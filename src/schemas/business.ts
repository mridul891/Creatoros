import { z } from "zod";

export const businessSchema = z.object({
  name: z
    .string()
    .min(1, "Business name is required")
    .max(100, "Business name is too long"),

  legalName: z
    .string()
    .max(150, "Legal name is too long")
    .optional()
    .or(z.literal("")),

  email: z
    .email("Enter a valid email address"),

  phone: z
    .string()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),

  taxId: z
    .string()
    .max(50, "Tax ID is too long")
    .optional()
    .or(z.literal("")),

  address: z.object({
    addressLine: z
      .string()
      .min(1, "Address is required"),

    city: z
      .string()
      .min(1, "City is required"),

    state: z
      .string()
      .min(1, "State is required"),

    postalCode: z
      .string()
      .min(1, "Postal code is required"),

    country: z
      .string()
      .min(1, "Country is required"),
  }),
});

export type BusinessInput = z.infer<typeof businessSchema>;