"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/db/prisma";
import type {
  InvoiceStatusValue,
  ManualInvoiceInput,
} from "@/types/invoice";
import {
  computeInvoiceTotals,
  parseDateString,
  round2,
} from "@/utils/invoiceCalculations";

export type InvoiceActionResult =
  | { status: "success"; invoiceId: string }
  | { status: "error"; message: string };

class InvoiceActionError extends Error {}

/** Throw to return a message to the user instead of a generic failure. */
function reject(message: string): never {
  throw new InvoiceActionError(message);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function refreshInvoicePages(invoiceId?: string) {
  revalidatePath("/dashboard/invoice");
  revalidatePath("/dashboard/invoice/generate");
  if (invoiceId) {
    revalidatePath(`/dashboard/invoice/${invoiceId}`);
    revalidatePath(`/dashboard/invoice/${invoiceId}/edit`);
  }
}

function totalsOf(
  items: ManualInvoiceInput["items"],
  taxes: NonNullable<ManualInvoiceInput["taxes"]>,
) {
  const rows = items.map((item, index) => ({
    id: String(index),
    name: item.description,
    description: item.description,
    quantity: Math.max(0, Number(item.quantity) || 0),
    unitPrice: Math.max(0, Number(item.unitPrice) || 0),
    discountPercent: 0,
  }));

  const computed = computeInvoiceTotals(
    rows,
    { discountType: "none", discountValue: 0 },
    { taxRate: taxes.reduce((sum, tax) => sum + Math.max(0, Number(tax.rate) || 0), 0) },
  );

  const taxRows = taxes.map((tax) => {
    const rate = Math.max(0, Number(tax.rate) || 0);
    return {
      label: text(tax.label) || "Tax",
      rate,
      amount: round2((computed.taxableAmount * rate) / 100),
    };
  });
  const taxTotal = round2(taxRows.reduce((sum, tax) => sum + tax.amount, 0));

  return {
    items: rows.filter((row) => row.description && row.quantity > 0),
    subtotal: computed.subtotal,
    discountAmount: 0,
    taxRows,
    taxTotal,
    total: round2(computed.taxableAmount + taxTotal),
  };
}

function addressOf(party: {
  addressLine?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}) {
  return {
    addressLine: text(party.addressLine),
    city: text(party.city),
    state: text(party.state),
    postalCode: text(party.postalCode),
    country: text(party.country),
  };
}

type Db = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function findBusinessId(
  db: Db,
  userId: string,
  seller: ManualInvoiceInput["seller"],
  fallbackEmail: string,
) {
  const data = {
    name: text(seller.businessName) || text(seller.name) || "My Business",
    email: text(seller.email) || fallbackEmail,
    phone: text(seller.phone) || null,
    taxId: text(seller.taxId) || null,
    address: addressOf(seller),
  };

  const existing = await db.business.findUnique({
    where: { ownerId: userId },
    select: { id: true },
  });

  if (existing) {
    await db.business.update({ where: { ownerId: userId }, data });
    return existing.id;
  }

  const created = await db.business.create({
    data: { ownerId: userId, ...data },
    select: { id: true },
  });
  return created.id;
}

async function findClientId(
  db: Db,
  businessId: string,
  customer: ManualInvoiceInput["customer"],
) {
  if (!text(customer.name)) {
    reject("Client name is required.");
  }

  const created = await db.client.create({
    data: {
      businessId,
      name: text(customer.name),
      email: text(customer.email),
      phone: text(customer.phone) || null,
      taxId: text(customer.taxId) || null,
      address: addressOf(customer),
    },
    select: { id: true },
  });
  return created.id;
}

async function nextInvoiceNumber(
  db: Db,
  userId: string,
  issueDate: string,
) {
  const year = parseDateString(issueDate).getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));

  const count = await db.invoice.count({
    where: { userId, issuedAt: { gte: start, lt: end } },
  });

  return `INV-${year}-${String(count + 1).padStart(4, "0")}`;
}

function paymentOf(payment: ManualInvoiceInput["paymentDetails"]) {
  if (!payment || (!text(payment.accountName) && !text(payment.accountNumber))) {
    return null;
  }

  return {
    accountName: text(payment.accountName),
    accountNumber: text(payment.accountNumber),
    ifscCode: text(payment.ifscOrSwift),
    bankName: text(payment.bankName),
    anotherId: text(payment.upiOrPaypal),
  };
}

function failure(error: unknown, fallback: string): InvoiceActionResult {
  if (error instanceof InvoiceActionError) {
    return { status: "error", message: error.message };
  }

  console.error("invoice action failed", error);
  return { status: "error", message: fallback };
}

/** Creates a brand-new invoice with its business, client, items, taxes and payment. */
export async function createInvoice(
  data: ManualInvoiceInput,
): Promise<InvoiceActionResult> {
  const { userId } = await requireUser();

  try {
    const totals = totalsOf(data.items ?? [], [
      ...(data.taxes ?? []),
    ]);

    if (totals.items.length === 0) {
      return {
        status: "error",
        message: "Add at least one line item to create an invoice.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    const created = await prisma.$transaction(async (tx) => {
      const businessId = await findBusinessId(
        tx,
        userId,
        data.seller,
        user?.email ?? "",
      );

      let clientId: string;
      if (data.clientId) {
        const picked = await tx.client.findFirst({
          where: { id: data.clientId, businessId },
          select: { id: true },
        });
        if (!picked) {
          reject("The selected client no longer exists.");
        }
        clientId = (picked as { id: string }).id;
      } else {
        clientId = await findClientId(tx, businessId, data.customer);
      }

      const invoiceNumber =
        text(data.invoiceNumber) ||
        (await nextInvoiceNumber(tx, userId, data.issueDate));

      const duplicate = await tx.invoice.findFirst({
        where: { userId, invoiceNumber },
        select: { id: true },
      });
      if (duplicate) {
        reject(`You already have an invoice numbered ${invoiceNumber}.`);
      }

      const payment = paymentOf(data.paymentDetails);

      return tx.invoice.create({
        data: {
          userId,
          businessId,
          clientId,
          invoiceNumber,
          status: data.status,
          amount: totals.total,
          currency: text(data.currency) || "USD",
          issuedAt: parseDateString(data.issueDate),
          dueDate: data.dueDate ? parseDateString(data.dueDate) : null,
          paidDate: data.status === "Paid" ? new Date() : null,
          metadata: {
            notes: text(data.notes),
            terms: text(data.terms),
          },
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          taxTotal: totals.taxTotal,
          amountPaid: Math.max(0, Number(data.amountPaid) || 0),
          items: {
            create: totals.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: round2(item.quantity * item.unitPrice),
            })),
          },
          invoiceTaxes: { create: totals.taxRows },
          ...(payment ? { payments: { create: payment } } : {}),
        },
        select: { id: true },
      });
    });

    refreshInvoicePages(created.id);
    return { status: "success", invoiceId: created.id };
  } catch (error) {
    return failure(
      error,
      "We could not save your invoice right now. Please try again.",
    );
  }
}

/** Saves edits to an existing invoice, replacing its items, taxes and payment. */
export async function saveInvoice(
  invoiceId: string,
  data: ManualInvoiceInput,
): Promise<InvoiceActionResult> {
  const { userId } = await requireUser();

  try {
    const totals = totalsOf(data.items ?? [], [
      ...(data.taxes ?? []),
    ]);

    if (totals.items.length === 0) {
      return {
        status: "error",
        message: "Add at least one line item to save this invoice.",
      };
    }

    const existing = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId, deletedAt: null },
      select: { id: true, clientId: true },
    });
    if (!existing) {
      return { status: "error", message: "Invoice not found." };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    await prisma.$transaction(async (tx) => {
      const businessId = await findBusinessId(
        tx,
        userId,
        data.seller,
        user?.email ?? "",
      );

      let clientId = existing.clientId;
      if (data.clientId && data.clientId !== existing.clientId) {
        const picked = await tx.client.findFirst({
          where: { id: data.clientId, businessId },
          select: { id: true },
        });
        if (!picked) {
          reject("The selected client no longer exists.");
        }
        clientId = (picked as { id: string }).id;
      } else if (!data.clientId) {
        await tx.client.update({
          where: { id: existing.clientId },
          data: {
            name: text(data.customer.name) || "Client",
            email: text(data.customer.email),
            phone: text(data.customer.phone) || null,
            taxId: text(data.customer.taxId) || null,
            address: addressOf(data.customer),
          },
        });
      }

      const invoiceNumber = text(data.invoiceNumber);
      if (invoiceNumber) {
        const duplicate = await tx.invoice.findFirst({
          where: { userId, invoiceNumber, id: { not: invoiceId } },
          select: { id: true },
        });
        if (duplicate) {
          reject(`You already have another invoice numbered ${invoiceNumber}.`);
        }
      }

      const payment = paymentOf(data.paymentDetails);

      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          businessId,
          clientId,
          ...(invoiceNumber ? { invoiceNumber } : {}),
          status: data.status,
          amount: totals.total,
          currency: text(data.currency) || "USD",
          issuedAt: parseDateString(data.issueDate),
          dueDate: data.dueDate ? parseDateString(data.dueDate) : null,
          paidDate: data.status === "Paid" ? new Date() : null,
          metadata: {
            notes: text(data.notes),
            terms: text(data.terms),
          },
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          taxTotal: totals.taxTotal,
          amountPaid: Math.max(0, Number(data.amountPaid) || 0),
          items: {
            deleteMany: {},
            create: totals.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: round2(item.quantity * item.unitPrice),
            })),
          },
          invoiceTaxes: { deleteMany: {}, create: totals.taxRows },
        },
      });

      await tx.payment.deleteMany({ where: { invoiceId } });
      if (payment) {
        await tx.payment.create({ data: { invoiceId, ...payment } });
      }
    });

    refreshInvoicePages(invoiceId);
    return { status: "success", invoiceId };
  } catch (error) {
    return failure(
      error,
      "We could not update your invoice right now. Please try again.",
    );
  }
}

/** Permanently deletes an invoice and its items, taxes and payment. */
export async function deleteInvoice(
  invoiceId: string,
): Promise<InvoiceActionResult> {
  const { userId } = await requireUser();

  try {
    const deleted = await prisma.invoice.deleteMany({
      where: { id: invoiceId, userId },
    });

    if (deleted.count === 0) {
      return { status: "error", message: "Invoice not found." };
    }

    refreshInvoicePages();
    return { status: "success", invoiceId };
  } catch (error) {
    return failure(error, "We could not delete this invoice. Please try again.");
  }
}

/** Changes an invoice's status (sets the paid date when marked Paid). */
export async function changeInvoiceStatus(
  invoiceId: string,
  status: InvoiceStatusValue,
): Promise<InvoiceActionResult> {
  const { userId } = await requireUser();

  try {
    const existing = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId },
      select: { id: true },
    });

    if (!existing) {
      return { status: "error", message: "Invoice not found." };
    }

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status,
        paidDate: status === "Paid" ? new Date() : null,
      },
    });

    refreshInvoicePages(invoiceId);
    return { status: "success", invoiceId };
  } catch (error) {
    return failure(
      error,
      "We could not update the invoice status. Please try again.",
    );
  }
}



export async function getInvoiceById(invoiceId: string){
  const user  = await requireUser()
  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    include: {
      items: true,
      invoiceTaxes: true,
      business: true,
      client: true,
    },
  })

  if (!invoice) {
    throw new Error("Invoice not found")
  }

  if (invoice.userId !== user.userId) {
    throw new Error("You do not have permission to view this invoice")
  }


  return invoice
}



