import { z } from "zod";

/** IDs are accepted only as references; verify ownership on the server. */
export const invoiceItemSchema = z.object({
  id: z.uuid(),
  description: z.string().trim().min(1, "Description is required"),
  quantity: z.number().int("Quantity must be a whole number").positive("Quantity must be greater than 0"),
  unitPrice: z.number().positive("Unit price must be greater than 0"),
});

export const invoiceTaxSchema = z.object({
  id: z.uuid(),
  label: z.string().trim().min(1, "Tax name is required"),
  rate: z.number().min(0, "Tax rate cannot be negative").max(100, "Tax rate cannot exceed 100%"),
});

const emailSchema = z.union([z.email("Please enter a valid email address"), z.literal("")]);

export const invoiceSellerSchema = z.object({
  businessName: z.string().trim().min(1, "Business name is required"),
  contactName: z.string().trim().optional(),
  email: z.email("Please enter a valid email address"),
  phone: z.string().trim().optional(),
  address: z.string().trim().min(1, "Address is required"),
  city: z.string().trim().min(1, "City is required"),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required"),
  taxId: z.string().trim().optional(),
});

export const invoiceCustomerSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required"),
  email: emailSchema.optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().min(1, "Billing address is required"),
  city: z.string().trim().min(1, "City is required"),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required"),
  taxId: z.string().trim().optional(),
});

export const paymentDetailsSchema = z.object({
  accountName: z.string().trim().optional(),
  accountNumber: z.string().trim().optional(),
  bankName: z.string().trim().optional(),
  ifscOrSwift: z.string().trim().optional(),
  upiOrPaypal: z.string().trim().optional(),
});

const invoiceBaseSchema = z.object({
  invoiceNumber: z.string().trim().min(1, "Invoice number is required"),
  clientId: z.uuid("Please select a valid client").optional(),
  currency: z.enum(["INR", "USD", "EUR", "GBP", "AUD", "CAD", "AED", "SGD"]).default("INR"),
  issuedAt: z.date(),
  dueDate: z.date().optional(),
  billfrom: invoiceSellerSchema,
  billto: invoiceCustomerSchema,
  items: z.array(invoiceItemSchema).min(1, "At least one invoice item is required"),
  taxes: z.array(invoiceTaxSchema).default([]),
  amountPaid: z.number().nonnegative("Amount paid cannot be negative").default(0),
  paymentDetails: paymentDetailsSchema.optional(),
  notes: z.string().trim().optional(),
  terms: z.string().trim().optional(),
});

export const invoiceFormSchema = invoiceBaseSchema.superRefine((data, ctx) => {
  if (data.dueDate && data.dueDate < data.issuedAt) {
    ctx.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Due date cannot be before issue date",
    });
  }
});

/** PATCH-style updates: omitted fields are unchanged. */
export const invoiceFormUpdateSchema = invoiceBaseSchema.partial().superRefine((data, ctx) => {
  if (data.issuedAt && data.dueDate && data.dueDate < data.issuedAt) {
    ctx.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Due date cannot be before issue date",
    });
  }
});

export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type InvoiceTax = z.infer<typeof invoiceTaxSchema>;
export type InvoiceSeller = z.infer<typeof invoiceSellerSchema>;
export type InvoiceCustomer = z.infer<typeof invoiceCustomerSchema>;
export type PaymentDetails = z.infer<typeof paymentDetailsSchema>;
export type InvoiceFormInput = z.input<typeof invoiceFormSchema>;
export type InvoiceFormValues = z.output<typeof invoiceFormSchema>;
export type InvoiceFormUpdateInput = z.input<typeof invoiceFormUpdateSchema>;
export type InvoiceFormUpdateValues = z.output<typeof invoiceFormUpdateSchema>;
