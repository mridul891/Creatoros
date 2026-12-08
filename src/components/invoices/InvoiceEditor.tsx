"use client"

import { useRouter } from "next/navigation"
import { useMemo, useRef, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  createInvoice,
  saveInvoice,
} from "@/app/actions/invoiceActions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { InvoicePdfPreview } from "@/components/invoices/InvoicePdfPreview"
import { PdfWorkerSetup } from "@/components/invoices/PdfWorkerSetup"
import type { InvoicePdfModel } from "@/components/invoices/InvoicePdfTemplate"
import type {
  BusinessFormDefaults,
  ClientOption,
} from "@/server/invoiceService"
import type {
  InvoiceDetailData,
  InvoiceStatusValue,
} from "@/types/invoice"

type SectionProps = {
  title: string
  description?: string
  children: React.ReactNode
}

function Section({ title, description, children }: SectionProps) {
  return (
    <section className="rounded-xl border bg-card">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold text-sm tracking-[-0.01em]">{title}</h2>

        {description ? (
          <p className="mt-0.5 text-muted-foreground text-xs">{description}</p>
        ) : null}
      </div>

      <div className="space-y-4 p-4">{children}</div>
    </section>
  )
}

function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
}

const inputProps = {
  className: "bg-background",
}

type ItemField = {
  description: string
  quantity: number
  unitPrice: number
}

type TaxField = {
  id: string
  label: string
  rate: number
}

type EditorValues = {
  invoiceNumber: string
  status: InvoiceStatusValue
  currency: string
  issueDate: string
  dueDate: string
  clientId: string | null
  seller: {
    businessName: string
    name: string
    email: string
    phone: string
    addressLine: string
    city: string
    state: string
    postalCode: string
    country: string
    taxId: string
  }
  customer: {
    name: string
    email: string
    phone: string
    addressLine: string
    city: string
    state: string
    postalCode: string
    country: string
    taxId: string
  }
  items: ItemField[]
  taxes: TaxField[]
  amountPaid: number
  paymentDetails: {
    accountName: string
    accountNumber: string
    ifscOrSwift: string
    bankName: string
    upiOrPaypal: string
  }
  notes: string
  terms: string
}

function toDateInput(value: string | null | undefined, fallback: Date) {
  if (value) return value.slice(0, 10)
  return fallback.toISOString().slice(0, 10)
}

function detailToDefaults(detail: InvoiceDetailData): EditorValues {
  const today = new Date()
  return {
    invoiceNumber: detail.invoiceNumber,
    status: detail.status,
    currency: detail.currency,
    issueDate: toDateInput(detail.issuedAt, today),
    dueDate: toDateInput(
      detail.dueDate,
      new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
    ),
    clientId: null,
    seller: {
      businessName: detail.seller.businessName,
      name: detail.seller.name,
      email: detail.seller.email,
      phone: detail.seller.phone,
      addressLine: detail.seller.addressLine,
      city: detail.seller.city,
      state: detail.seller.state,
      postalCode: detail.seller.postalCode,
      country: detail.seller.country,
      taxId: detail.seller.taxId,
    },
    customer: {
      name: detail.customer.name,
      email: detail.customer.email,
      phone: detail.customer.phone,
      addressLine: detail.customer.addressLine,
      city: detail.customer.city,
      state: detail.customer.state,
      postalCode: detail.customer.postalCode,
      country: detail.customer.country,
      taxId: detail.customer.taxId,
    },
    items: detail.items.map((item) => ({
      description: item.description || item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    taxes:
      detail.taxRate > 0
        ? [
            {
              id: "tax-0",
              label: detail.taxLabel || "Tax",
              rate: detail.taxRate,
            },
          ]
        : [],
    amountPaid: detail.amountPaid,
    paymentDetails: { ...detail.paymentDetails },
    notes: detail.notes,
    terms: detail.terms,
  }
}

function createDefaults(
  business: BusinessFormDefaults | null,
  initialData?: Partial<EditorValues>
): EditorValues {
  const today = new Date()
  return {
    invoiceNumber: initialData?.invoiceNumber ?? "",
    status: initialData?.status ?? "Draft",
    currency: initialData?.currency ?? "INR",
    issueDate: initialData?.issueDate ?? today.toISOString().slice(0, 10),
    dueDate:
      initialData?.dueDate ??
      new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
    clientId: null,
    seller: {
      businessName: business?.name ?? initialData?.seller?.businessName ?? "",
      name: initialData?.seller?.name ?? "",
      email: business?.email ?? initialData?.seller?.email ?? "",
      phone: business?.phone ?? initialData?.seller?.phone ?? "",
      addressLine:
        business?.addressLine ?? initialData?.seller?.addressLine ?? "",
      city: business?.city ?? initialData?.seller?.city ?? "",
      state: business?.state ?? initialData?.seller?.state ?? "",
      postalCode: business?.postalCode ?? initialData?.seller?.postalCode ?? "",
      country: business?.country ?? initialData?.seller?.country ?? "",
      taxId: business?.taxId ?? initialData?.seller?.taxId ?? "",
    },
    customer: {
      name: initialData?.customer?.name ?? "",
      email: initialData?.customer?.email ?? "",
      phone: initialData?.customer?.phone ?? "",
      addressLine: initialData?.customer?.addressLine ?? "",
      city: initialData?.customer?.city ?? "",
      state: initialData?.customer?.state ?? "",
      postalCode: initialData?.customer?.postalCode ?? "",
      country: initialData?.customer?.country ?? "",
      taxId: initialData?.customer?.taxId ?? "",
    },
    items: initialData?.items ?? [
      { description: "", quantity: 1, unitPrice: 0 },
    ],
    taxes: initialData?.taxes ?? [],
    amountPaid: initialData?.amountPaid ?? 0,
    paymentDetails: {
      accountName: initialData?.paymentDetails?.accountName ?? "",
      accountNumber: initialData?.paymentDetails?.accountNumber ?? "",
      ifscOrSwift: initialData?.paymentDetails?.ifscOrSwift ?? "",
      bankName: initialData?.paymentDetails?.bankName ?? "",
      upiOrPaypal: initialData?.paymentDetails?.upiOrPaypal ?? "",
    },
    notes:
      initialData?.notes ??
      "Thank you for your business. Please make the payment by the due date.",
    terms: initialData?.terms ?? "",
  }
}

function round2(value: number) {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100
}

export function InvoiceEditor({
  initialData,
  mode = "create",
  invoiceId,
  initialInvoice,
  clients = [],
  business = null,
}: {
  initialData?: Partial<EditorValues>
  mode?: "create" | "edit"
  invoiceId?: string
  initialInvoice?: InvoiceDetailData | null
  clients?: ClientOption[]
  business?: BusinessFormDefaults | null
}) {
  const router = useRouter()
  const taxCounter = useRef(0)
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<EditorValues>({
    defaultValues: initialInvoice
      ? detailToDefaults(initialInvoice)
      : createDefaults(business, initialData),
  })

  const { register, handleSubmit, setValue, watch, control } = form

  const {
    fields: itemFields,
    append: appendItem,
    remove: removeItem,
  } = useFieldArray({ control, name: "items" })

  const {
    fields: taxFields,
    append: appendTax,
    remove: removeTax,
  } = useFieldArray({ control, name: "taxes" })

  const watchedItems = watch("items")
  const watchedTaxes = watch("taxes")
  const watchedCurrency = watch("currency")
  const watchedClientId = watch("clientId")
  const watchedSeller = watch("seller")
  const watchedCustomer = watch("customer")
  const watchedPaymentDetails = watch("paymentDetails")
  const watchedNotes = watch("notes")
  const watchedTerms = watch("terms")
  const watchedInvoiceNumber = watch("invoiceNumber")
  const watchedIssueDate = watch("issueDate")
  const watchedDueDate = watch("dueDate")
  const watchedAmountPaid = watch("amountPaid")
  const watchedStatus = watch("status")

  const totals = useMemo(() => {
    const subtotal = round2(
      (watchedItems ?? []).reduce(
        (sum, item) =>
          sum +
          Math.max(0, Number(item.quantity) || 0) *
            Math.max(0, Number(item.unitPrice) || 0),
        0
      )
    )
    const taxRows = (watchedTaxes ?? []).map((tax) => ({
      ...tax,
      amount: round2((subtotal * Math.max(Number(tax.rate) || 0, 0)) / 100),
    }))
    const taxAmount = round2(taxRows.reduce((sum, t) => sum + t.amount, 0))
    return {
      subtotal,
      taxAmount,
      total: round2(subtotal + taxAmount),
      taxRows,
    }
  }, [watchedItems, watchedTaxes])

  const pdfModel = useMemo<InvoicePdfModel>(() => {
    const currency = watchedCurrency || "USD"
    const amountPaid = Math.max(0, Number(watchedAmountPaid) || 0)
    const validTaxes = (watchedTaxes ?? []).map((tax) => ({
      ...tax,
      label: tax.label.trim() || "Tax",
    }))

    return {
      invoiceNumber: watchedInvoiceNumber || "",
      currency,
      status: watchedStatus,
      issuedAt: watchedIssueDate,
      dueDate: watchedDueDate || null,
      seller: { ...watchedSeller, logoUrl: "", website: "" },
      customer: watchedCustomer,
      shipping: null,
      shippingSameAsBilling: true,
      items: (watchedItems ?? [])
        .filter((item) => item.description.trim())
        .map((item, index) => {
          const quantity = Math.max(0, Number(item.quantity) || 0)
          const unitPrice = Math.max(0, Number(item.unitPrice) || 0)
          return {
            id: `draft-${index}`,
            name: item.description,
            description: "",
            quantity,
            unitPrice,
            discountPercent: 0,
            lineSubtotal: round2(quantity * unitPrice),
            lineDiscount: 0,
            lineTotal: round2(quantity * unitPrice),
          }
        }),
      discountType: "none",
      discountValue: 0,
      taxLabel: validTaxes.map((tax) => tax.label).join(" + "),
      taxRate: validTaxes.reduce(
        (sum, tax) => sum + Math.max(0, Number(tax.rate) || 0),
        0
      ),
      totals: {
        subtotal: totals.subtotal,
        discountAmount: 0,
        taxableAmount: totals.subtotal,
        taxAmount: totals.taxAmount,
        total: totals.total,
      },
      amountPaid,
      balanceDue: round2(Math.max(totals.total - amountPaid, 0)),
      notes: watchedNotes,
      terms: watchedTerms,
      paymentDetails: watchedPaymentDetails,
    }
  }, [
    watchedCurrency,
    watchedStatus,
    watchedAmountPaid,
    watchedTaxes,
    watchedInvoiceNumber,
    watchedIssueDate,
    watchedDueDate,
    watchedSeller,
    watchedCustomer,
    watchedPaymentDetails,
    watchedNotes,
    watchedTerms,
    watchedItems,
    totals,
  ])

  function handleClientSelect(clientId: string) {
    if (!clientId) {
      setValue("clientId", null)
      return
    }
    const client = clients.find((c) => c.id === clientId)
    if (!client) return
    setValue("clientId", client.id)
    setValue("customer.name", client.name)
    setValue("customer.email", client.email)
    setValue("customer.phone", client.phone)
    setValue("customer.addressLine", client.addressLine)
    setValue("customer.city", client.city)
    setValue("customer.state", client.state)
    setValue("customer.postalCode", client.postalCode)
    setValue("customer.country", client.country)
    setValue("customer.taxId", client.taxId)
  }

  const onSubmit = async (data: EditorValues) => {
    const validItems = (data.items ?? []).filter(
      (item) => item.description.trim() && (Number(item.quantity) || 0) > 0
    )

    if (!data.customer.name.trim()) {
      toast.error("Please enter the customer name.")
      return
    }

    if (validItems.length === 0) {
      toast.error("Add at least one line item with a description and quantity.")
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        invoiceNumber: data.invoiceNumber.trim(),
        status: data.status,
        currency: data.currency,
        issueDate: data.issueDate,
        dueDate: data.dueDate || null,
        seller: data.seller,
        clientId: data.clientId,
        customer: data.customer,
        items: validItems.map((item) => ({
          description: item.description.trim(),
          quantity: Number(item.quantity) || 0,
          unitPrice: Number(item.unitPrice) || 0,
        })),
        taxes: (data.taxes ?? []).map((tax) => ({
          label: tax.label.trim() || "Tax",
          rate: Number(tax.rate) || 0,
        })),
        amountPaid: Number(data.amountPaid) || 0,
        paymentDetails: data.paymentDetails,
        notes: data.notes,
        terms: data.terms,
      }

      const result =
        mode === "edit" && invoiceId
          ? await saveInvoice(invoiceId, payload)
          : await createInvoice(payload)

      if (result.status === "error") {
        toast.error(result.message)
        return
      }

      toast.success(mode === "edit" ? "Invoice updated." : "Invoice created.")
      router.push(`/dashboard/invoice/${result.invoiceId}`)
      router.refresh()
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)}>
      {/* =========================
      TOP ACTIONS
  ========================== */}
      <div className="flex shrink-0 items-center justify-end gap-2">
        <Button type="submit" disabled={isSaving}>
          {isSaving
            ? "Saving…"
            : mode === "edit"
              ? "Save Changes"
              : "Save Invoice"}
        </Button>
      </div>

      {/* =========================
      MAIN LAYOUT
  ========================== */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        {/* =====================================================
        LEFT — FORM
    ====================================================== */}
        <div className="flex flex-col gap-4">
          {/* =========================
          INVOICE DETAILS
      ========================== */}
          <Section title="Invoice details">
            <FieldGrid>
              <div className="space-y-1.5">
                <Label htmlFor="invoiceNumber">Invoice number</Label>

                <Input
                  id="invoiceNumber"
                  placeholder="Auto-generated if left blank"
                  {...inputProps}
                  {...register("invoiceNumber")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Currency</Label>

                <Select
                  value={watch("currency")}
                  onValueChange={(value) => setValue("currency", value)}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="INR">INR — ₹</SelectItem>
                    <SelectItem value="USD">USD — $</SelectItem>
                    <SelectItem value="EUR">EUR — €</SelectItem>
                    <SelectItem value="GBP">GBP — £</SelectItem>
                    <SelectItem value="AUD">AUD — A$</SelectItem>
                    <SelectItem value="CAD">CAD — C$</SelectItem>
                    <SelectItem value="AED">AED</SelectItem>
                    <SelectItem value="SGD">SGD — S$</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="issueDate">Invoice date</Label>

                <Input
                  id="issueDate"
                  type="date"
                  {...inputProps}
                  {...register("issueDate")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due date</Label>

                <Input
                  id="dueDate"
                  type="date"
                  {...inputProps}
                  {...register("dueDate")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>

                <Select
                  value={watch("status")}
                  onValueChange={(value) =>
                    setValue("status", value as InvoiceStatusValue)
                  }
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Sent">Sent</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="PartiallyPaid">
                      Partially Paid
                    </SelectItem>
                    <SelectItem value="Unpaid">Unpaid</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </FieldGrid>
          </Section>

          {/* =========================
          YOUR BUSINESS
      ========================== */}
          <Section
            title="Your business"
            description="Shown as the sender on the invoice."
          >
            <FieldGrid>
              <div className="space-y-1.5">
                <Label htmlFor="seller-businessName">Business name</Label>

                <Input
                  id="seller-businessName"
                  {...inputProps}
                  {...register("seller.businessName")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="seller-name">Contact name</Label>

                <Input
                  id="seller-name"
                  {...inputProps}
                  {...register("seller.name")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="seller-email">Email</Label>

                <Input
                  id="seller-email"
                  type="email"
                  {...inputProps}
                  {...register("seller.email")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="seller-phone">Phone</Label>

                <Input
                  id="seller-phone"
                  {...inputProps}
                  {...register("seller.phone")}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="seller-address">Address</Label>

                <Input
                  id="seller-address"
                  placeholder="Street and area"
                  {...inputProps}
                  {...register("seller.addressLine")}
                />
              </div>

              <FieldGrid>
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input {...inputProps} {...register("seller.city")} />
                </div>

                <div className="space-y-1.5">
                  <Label>State / region</Label>
                  <Input {...inputProps} {...register("seller.state")} />
                </div>

                <div className="space-y-1.5">
                  <Label>PIN / ZIP</Label>
                  <Input {...inputProps} {...register("seller.postalCode")} />
                </div>

                <div className="space-y-1.5">
                  <Label>Country</Label>
                  <Input {...inputProps} {...register("seller.country")} />
                </div>
              </FieldGrid>

              <div className="space-y-1.5">
                <Label htmlFor="seller-taxId">Tax ID (PAN / GSTIN / VAT)</Label>

                <Input
                  id="seller-taxId"
                  {...inputProps}
                  {...register("seller.taxId")}
                />
              </div>
            </FieldGrid>
          </Section>

          {/* =========================
          BILL TO
      ========================== */}
          <Section title="Bill to" description="Who receives this invoice.">
            {clients.length > 0 ? (
              <div className="space-y-1.5">
                <Label>Saved client (optional)</Label>

                <Select
                  value={watchedClientId ?? ""}
                  onValueChange={handleClientSelect}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="Select a saved client or enter details below" />
                  </SelectTrigger>

                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name} — {client.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <p className="text-muted-foreground text-xs">
                  {watchedClientId
                    ? "Using saved client. Edit any field to create a new client instead."
                    : "Pick a saved client to autofill, or fill in the details to create a new one."}
                </p>
              </div>
            ) : null}

            <FieldGrid>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customer-name">Customer or brand *</Label>

                <Input
                  id="customer-name"
                  {...inputProps}
                  {...register("customer.name", {
                    onChange: () => setValue("clientId", null),
                  })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customer-email">Email</Label>

                <Input
                  id="customer-email"
                  type="email"
                  {...inputProps}
                  {...register("customer.email", {
                    onChange: () => setValue("clientId", null),
                  })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customer-phone">Phone</Label>

                <Input
                  id="customer-phone"
                  {...inputProps}
                  {...register("customer.phone", {
                    onChange: () => setValue("clientId", null),
                  })}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customer-address">Address</Label>

                <Input
                  id="customer-address"
                  {...inputProps}
                  {...register("customer.addressLine", {
                    onChange: () => setValue("clientId", null),
                  })}
                />
              </div>

              <FieldGrid>
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input
                    {...inputProps}
                    {...register("customer.city", {
                      onChange: () => setValue("clientId", null),
                    })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>State / region</Label>
                  <Input
                    {...inputProps}
                    {...register("customer.state", {
                      onChange: () => setValue("clientId", null),
                    })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>PIN / ZIP</Label>
                  <Input
                    {...inputProps}
                    {...register("customer.postalCode", {
                      onChange: () => setValue("clientId", null),
                    })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Country</Label>
                  <Input
                    {...inputProps}
                    {...register("customer.country", {
                      onChange: () => setValue("clientId", null),
                    })}
                  />
                </div>
              </FieldGrid>

              <div className="space-y-1.5">
                <Label htmlFor="customer-taxId">Their tax ID</Label>

                <Input
                  id="customer-taxId"
                  placeholder="Optional"
                  {...inputProps}
                  {...register("customer.taxId", {
                    onChange: () => setValue("clientId", null),
                  })}
                />
              </div>
            </FieldGrid>
          </Section>

          {/* =========================
          LINE ITEMS
      ========================== */}
          <Section title="Line items">
            <div className="flex flex-col gap-3">
              {itemFields.length === 0 ? (
                <div className="rounded-lg border border-dashed bg-muted/30 p-6 text-center">
                  <p className="text-muted-foreground text-sm">
                    No items added yet.
                  </p>

                  <p className="mt-1 text-muted-foreground text-xs">
                    Add an item to start building the invoice.
                  </p>
                </div>
              ) : (
                itemFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-[minmax(0,1fr)_110px_130px_auto]"
                  >
                    <div className="space-y-1.5">
                      <Label>Description</Label>

                      <Input
                        placeholder="Website redesign"
                        {...inputProps}
                        {...register(`items.${index}.description`)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Qty</Label>

                      <Input
                        type="number"
                        min={1}
                        {...inputProps}
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                        })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Unit price</Label>

                      <Input
                        type="number"
                        min={0}
                        {...inputProps}
                        {...register(`items.${index}.unitPrice`, {
                          valueAsNumber: true,
                        })}
                      />
                    </div>

                    <div className="flex items-end pb-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeItem(index)}
                        disabled={itemFields.length <= 1}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-fit"
              onClick={() =>
                appendItem({ description: "", quantity: 1, unitPrice: 0 })
              }
            >
              + Add Item
            </Button>

            <Separator />

            <FieldGrid>
              <div className="space-y-1.5">
                <Label htmlFor="amountPaid">Amount already paid</Label>

                <Input
                  id="amountPaid"
                  type="number"
                  {...inputProps}
                  {...register("amountPaid", {
                    valueAsNumber: true,
                  })}
                />
              </div>
            </FieldGrid>

            {/* TAXES */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Taxes</Label>

                  <p className="text-muted-foreground text-xs">
                    Taxes applied to this invoice.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    taxCounter.current += 1
                    appendTax({
                      id: `tax-${Date.now()}-${taxCounter.current}`,
                      label: "",
                      rate: 0,
                    })
                  }}
                >
                  + Add Tax
                </Button>
              </div>

              {taxFields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/30 p-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]"
                >
                  <div className="space-y-1.5">
                    <Label>Tax label</Label>

                    <Input
                      placeholder="GST"
                      {...inputProps}
                      {...register(`taxes.${index}.label`)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Tax rate %</Label>

                    <Input
                      type="number"
                      {...inputProps}
                      {...register(`taxes.${index}.rate`, {
                        valueAsNumber: true,
                      })}
                    />
                  </div>

                  <div className="flex items-end pb-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeTax(index)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* =========================
          PAYMENT DETAILS
      ========================== */}
          <Section
            title="Payment details"
            description="How the client should pay you."
          >
            <FieldGrid>
              <div className="space-y-1.5">
                <Label>Account name</Label>

                <Input
                  {...inputProps}
                  {...register("paymentDetails.accountName")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Account no. / IBAN</Label>

                <Input
                  {...inputProps}
                  {...register("paymentDetails.accountNumber")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>IFSC / SWIFT</Label>

                <Input
                  {...inputProps}
                  {...register("paymentDetails.ifscOrSwift")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Bank name</Label>

                <Input
                  {...inputProps}
                  {...register("paymentDetails.bankName")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>UPI / PayPal</Label>

                <Input
                  placeholder="Optional"
                  {...inputProps}
                  {...register("paymentDetails.upiOrPaypal")}
                />
              </div>
            </FieldGrid>
          </Section>

          {/* =========================
          NOTES & TERMS
      ========================== */}
          <Section title="Notes & terms">
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>

              <Textarea
                id="notes"
                placeholder="Thank you for your business!"
                className="min-h-[70px] bg-background"
                {...register("notes")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="terms">Terms & conditions</Label>

              <Textarea
                id="terms"
                placeholder="Payment due within 15 days."
                className="min-h-[70px] bg-background"
                {...register("terms")}
              />
            </div>
          </Section>
        </div>

        {/* =====================================================
        RIGHT — LIVE PDF PREVIEW
    ====================================================== */}
        <div className="xl:sticky xl:top-20">
          <PdfWorkerSetup>
            <InvoicePdfPreview
              model={pdfModel}
              filename={watchedInvoiceNumber || "invoice-draft"}
            />
          </PdfWorkerSetup>
        </div>
      </div>
    </form>
  )
}
