import { z } from "zod"
import { businessSchema } from "./business"

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120, "Name is too long"),
  email: z
    .email("Enter a valid email address"),
  business : businessSchema
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
