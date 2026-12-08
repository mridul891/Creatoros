"use server"

import { revalidatePath } from "next/cache"
import { requireUser } from "@/lib/auth/require-user"
import { prisma } from "@/lib/db/prisma"
import { getFieldErrors } from "@/lib/utils/form-errors"
import type { BusinessInput } from "@/schemas/business"
import { updateProfileSchema } from "@/schemas/profile"

export type UpdateProfileResult =
  | { status: "success" }
  | {
      status: "error"
      message: string
      fieldErrors?: Partial<Record<string, string>>
    }

export async function updateProfileAction(
  input: unknown
): Promise<UpdateProfileResult> {
  const { userId } = await requireUser()

  const parsed = updateProfileSchema.safeParse(input)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: getFieldErrors<string>(parsed.error),
    }
  }
  if (!userId) {
    return {
      status: "error",
      message: "You must be logged in to update your profile.",
    }
  }
  try {
    const data = parsed.data
    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          name: data.name,
        },
      }),

      prisma.business.upsert({
        where: {
          ownerId: userId,
        },
        create: {
          ownerId: userId,
          name: data.business.name,
          legalName: data.business.legalName || null,
          email: data.business.email,
          phone: data.business.phone || null,
          taxId: data.business.taxId || null,
          address: {
            addressLine: data.business.address.addressLine,
            city: data.business.address.city,
            state: data.business.address.state,
            postalCode: data.business.address.postalCode,
            country: data.business.address.country,
          },
        },
        update: {
          name: data.business.name,
          legalName: data.business.legalName || null,
          email: data.business.email,
          phone: data.business.phone || null,
          taxId: data.business.taxId || null,
          address: {
            addressLine: data.business.address.addressLine,
            city: data.business.address.city,
            state: data.business.address.state,
            postalCode: data.business.address.postalCode,
            country: data.business.address.country,
          },
        },
      }),
    ])

    revalidatePath("/profile")
    return { status: "success" }
  } catch (error) {
    console.error("profile.update_failed", { userId: userId, error })

    return {
      status: "error",
      message: "We could not update your profile right now. Please try again.",
    }
  }
}

export async function getProfileAction(): Promise<{
  status: "success" | "error"
  message?: string
  data?: { name: string; email: string; business: BusinessInput }
}> {
  const { userId } = await requireUser()
  try {
    const profile = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        business: true,
      },
    })

    if (!profile) {
      return {
        status: "error",
        message: "Profile not found.",
      }
    }

    const address = (profile.business?.address ?? {}) as Partial<
      Record<
        "addressLine" | "city" | "state" | "postalCode" | "country",
        unknown
      >
    >
    const text = (value: unknown) => (typeof value === "string" ? value : "")

    return {
      status: "success",
      data: {
        name: profile.name ?? "",
        email: profile.email,
        business: {
          name: profile.business?.name ?? "",
          legalName: profile.business?.legalName ?? "",
          email: profile.business?.email ?? profile.email,
          phone: profile.business?.phone ?? "",
          taxId: profile.business?.taxId ?? "",
          address: {
            addressLine: text(address.addressLine),
            city: text(address.city),
            state: text(address.state),
            postalCode: text(address.postalCode),
            country: text(address.country),
          },
        },
      },
    }
  } catch (error) {
    console.error("profile.fetch_failed", { userId: userId, error })

    return {
      status: "error",
      message: "We could not fetch your profile right now. Please try again.",
    }
  }
}
