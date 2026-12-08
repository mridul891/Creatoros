import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type {
  InvoiceDetailData,
  InvoiceItemData,
  InvoiceListItem,
  InvoiceParty,
  InvoicePaymentDetails,
  InvoiceSellerDetails,
  InvoiceStatusValue,
  RecentInvoice,
} from "@/types/invoice";
import {
  computeBalanceDue,
  computeInvoiceTotals,
  round2,
} from "@/utils/invoiceCalculations";
import { requireUser } from "@/lib/auth/require-user";

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

function readJsonObject<T extends object>(
  value: Prisma.JsonValue | null | undefined,
): Partial<T> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value as Partial<T>;
}

const ADDRESS_KEYS = [
  "addressLine",
  "city",
  "state",
  "postalCode",
  "country",
] as const;

type AddressFields = Record<(typeof ADDRESS_KEYS)[number], string>;

function readAddress(value: Prisma.JsonValue | null | undefined): AddressFields {
  const partial = readJsonObject<Partial<AddressFields>>(value);

  return Object.fromEntries(
    ADDRESS_KEYS.map((key) => [key, str(partial[key])]),
  ) as AddressFields;
}

export async function listRecentInvoices(
  userId: string,
  limit = 5,
): Promise<RecentInvoice[]> {
  const records = await prisma.invoice.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      client: { select: { name: true } },
    },
  });

  return records.map((record) => ({
    id: record.id,
    invoiceNumber: record.invoiceNumber,
    clientName: record.client?.name ?? null,
    amount: Number(record.amount),
    currency: record.currency,
    issuedAt: record.issuedAt,
  }));
}

type InvoiceDetailRecord = Prisma.InvoiceGetPayload<{
  include: {
    business: true;
    client: true;
    items: true;
    invoiceTaxes: true;
    payments: true;
  };
}>;

const BLANK_PAYMENT: InvoicePaymentDetails = {
  accountName: "",
  accountNumber: "",
  ifscOrSwift: "",
  bankName: "",
  upiOrPaypal: "",
};

export function mapInvoiceToDetail(
  record: InvoiceDetailRecord,
): InvoiceDetailData {
  const metadata = readJsonObject<{
    notes?: unknown;
    terms?: unknown;
    paymentDetails?: unknown;
  }>(record.metadata);

  const seller: InvoiceSellerDetails = {
    businessName: record.business.name,
    logoUrl: "",
    website: "",
    name: record.business.name,
    email: record.business.email,
    phone: record.business.phone ?? "",
    ...readAddress(record.business.address),
    taxId: record.business.taxId ?? "",
  };

  const customer: InvoiceParty = {
    name: record.client.name,
    email: record.client.email,
    phone: record.client.phone ?? "",
    ...readAddress(record.client.address),
    taxId: record.client.taxId ?? "",
  };

  const storedItems: InvoiceItemData[] = [...record.items]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((item) => ({
      id: item.id,
      name: item.description,
      description: "",
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      discountPercent: 0,
    }));

  const { items } = computeInvoiceTotals(
    storedItems.length > 0
      ? storedItems
      : [
          {
            id: "1",
            name: "Services",
            description: "",
            quantity: 1,
            unitPrice: Number(record.amount),
            discountPercent: 0,
          },
        ],
    { discountType: "none", discountValue: 0 },
    { taxRate: 0 },
  );

  const taxes = [...record.invoiceTaxes].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  const subtotal = Number(record.subtotal);
  const discountAmount = Number(record.discountAmount);
  const taxAmount = Number(record.taxTotal);
  const total = Number(record.amount);
  const amountPaid = Number(record.amountPaid);

  const dbPayment = record.payments
    ? {
        accountName: record.payments.accountName,
        accountNumber: record.payments.accountNumber,
        ifscOrSwift: record.payments.ifscCode,
        bankName: record.payments.bankName,
        upiOrPaypal: record.payments.anotherId,
      }
    : null;

  return {
    id: record.id,
    invoiceNumber: record.invoiceNumber,
    status: record.status as InvoiceStatusValue,
    currency: record.currency,
    issuedAt: toDateString(record.issuedAt),
    dueDate: record.dueDate ? toDateString(record.dueDate) : null,
    paidDate: record.paidDate ? toDateString(record.paidDate) : null,
    seller,
    customer,
    shipping: null,
    shippingSameAsBilling: true,
    items,
    discountType: discountAmount > 0 ? "fixed" : "none",
    discountValue: discountAmount > 0 ? discountAmount : 0,
    taxLabel: taxes.map((tax) => tax.label).join(" + "),
    taxRate: taxes.reduce((sum, tax) => sum + Number(tax.rate), 0),
    totals: {
      subtotal,
      discountAmount,
      taxableAmount: round2(subtotal - discountAmount),
      taxAmount,
      total,
    },
    amountPaid,
    balanceDue: computeBalanceDue(total, amountPaid),
    notes: str(metadata.notes),
    terms: str(metadata.terms),
    paymentDetails: {
      ...BLANK_PAYMENT,
      ...readJsonObject<InvoicePaymentDetails>(
        metadata.paymentDetails as Prisma.JsonValue | undefined,
      ),
      ...(dbPayment ?? {}),
    },
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function listInvoicesForUser(): Promise<InvoiceListItem[]> {
  const { userId } = await requireUser();
  const records = await prisma.invoice.findMany({
    where: { userId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { name: true } },
    },
  });

  return records.map((record) => ({
    id: record.id,
    invoiceNumber: record.invoiceNumber,
    customerName: record.client?.name ?? null,
    status: record.status as InvoiceStatusValue,
    amount: Number(record.amount),
    currency: record.currency,
    issuedAt: record.issuedAt,
    dueDate: record.dueDate,
    updatedAt: record.updatedAt,
  }));
}

export async function getInvoiceDetailForUser(
  userId: string,
  invoiceId: string,
): Promise<InvoiceDetailData | null> {
  const record = await prisma.invoice.findFirst({
    where: { id: invoiceId, userId, deletedAt: null },
    include: {
      business: true,
      client: true,
      items: true,
      invoiceTaxes: true,
      payments: true,
    },
  });

  if (!record) {
    return null;
  }

  return mapInvoiceToDetail(record);
}

export type BusinessFormDefaults = {
  name: string;
  legalName: string;
  email: string;
  phone: string;
  taxId: string;
} & AddressFields;

export type ClientOption = {
  id: string;
  name: string;
  email: string;
  phone: string;
  taxId: string;
} & AddressFields;

export type InvoiceFormContext = {
  business: BusinessFormDefaults | null;
  clients: ClientOption[];
};

export async function getInvoiceFormContext(
  userId: string,
): Promise<InvoiceFormContext> {
  const [business, clients] = await Promise.all([
    prisma.business.findUnique({ where: { ownerId: userId } }),
    prisma.client.findMany({
      where: { business: { ownerId: userId } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    business: business
      ? {
          name: business.name,
          legalName: business.legalName ?? "",
          email: business.email,
          phone: business.phone ?? "",
          taxId: business.taxId ?? "",
          ...readAddress(business.address),
        }
      : null,
    clients: clients.map((client) => ({
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone ?? "",
      taxId: client.taxId ?? "",
      ...readAddress(client.address),
    })),
  };
}
