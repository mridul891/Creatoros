"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { updateProfileAction } from "@/app/actions/profileActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/schemas/profile";
import type { BusinessInput } from "@/schemas/business";

export type ProfileFormProps = {
  name: string;
  email: string;
  business: BusinessInput;
};

export function ProfileForm({ name , email , business }: ProfileFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),

    defaultValues: {
      name: name ?? "",
      email: email ?? "",
      business: {
        name: business.name ?? "",
        legalName: business.legalName ?? "",
        email: business.email ?? "",
        phone: business.phone ?? "",
        taxId: business.taxId ?? "",

        address: {
          addressLine: business.address?.addressLine ?? "",
          city: business.address?.city ?? "",
          state: business.address?.state ?? "",
          postalCode: business.address?.postalCode ?? "",
          country: business.address?.country ?? "",
        },
      },
    },

    mode: "onBlur",
  });

  async function onSubmit(data: UpdateProfileInput) {
    setIsSubmitting(true);

    try {
      const result = await updateProfileAction(data);

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success("Profile updated successfully.");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
    >
      {/* Personal information */}
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">
            Personal information
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Your personal details and account information.
          </p>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>

            <Input
              id="name"
              {...form.register("name")}
              aria-invalid={!!errors.name}
            />

            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              value={email}
              disabled
              className="bg-muted text-muted-foreground"
            />

            <p className="text-xs text-muted-foreground">
              Your sign-in email cannot be changed.
            </p>
          </div>
        </div>
      </section>

      {/* Business information */}
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">
            Business information
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Details that will appear on your invoices and business documents.
          </p>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          {/* Business name */}
          <div className="space-y-1.5">
            <Label htmlFor="business-name">Business name</Label>

            <Input
              id="business-name"
              {...form.register("business.name")}
              placeholder="Acme Inc."
              aria-invalid={!!errors.business?.name}
            />

            {errors.business?.name && (
              <p className="text-xs text-destructive">
                {errors.business.name.message}
              </p>
            )}
          </div>

          {/* Legal name */}
          <div className="space-y-1.5">
            <Label htmlFor="legal-name">
              Legal name
              <span className="ml-1 font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>

            <Input
              id="legal-name"
              {...form.register("business.legalName")}
              placeholder="Acme Private Limited"
              aria-invalid={!!errors.business?.legalName}
            />

            {errors.business?.legalName && (
              <p className="text-xs text-destructive">
                {errors.business.legalName.message}
              </p>
            )}
          </div>

          {/* Business email */}
          <div className="space-y-1.5">
            <Label htmlFor="business-email">Business email</Label>

            <Input
              id="business-email"
              type="email"
              {...form.register("business.email")}
              placeholder="hello@acme.com"
              aria-invalid={!!errors.business?.email }
            />

            {errors.business?.email && (
              <p className="text-xs text-destructive">
                {errors.business.email.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <Label htmlFor="phone">
              Phone
              <span className="ml-1 font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>

            <Input
              id="phone"
              type="tel"
              {...form.register("business.phone")}
              placeholder="+91 98765 43210"
              aria-invalid={!!errors.business?.phone}
            />

            {errors.business?.phone && (
              <p className="text-xs text-destructive">
                {errors.business.phone.message}
              </p>
            )}
          </div>

          {/* Tax ID */}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="tax-id">
              Tax ID
              <span className="ml-1 font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>

            <Input
              id="tax-id"
              {...form.register("business.taxId")}
              placeholder="GSTIN / Tax identification number"
              aria-invalid={!!errors.business?.taxId}
            />

            {errors.business?.taxId && (
              <p className="text-xs text-destructive">
                {errors.business.taxId.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Business address */}
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">
            Business address
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Your registered business address.
          </p>
        </div>

        <div className="grid gap-5 p-5">
          {/* Address line 1 */}
          <div className="space-y-1.5">
            <Label htmlFor="address-line1">Address</Label>

            <Input
              id="address-line1"
              {...form.register("business.address.addressLine")}
              placeholder="Street address"
              aria-invalid={!!errors.business?.address?.addressLine}
            />

            {errors.business?.address?.addressLine && (
              <p className="text-xs text-destructive">
                {errors.business.address.addressLine.message}
              </p>
            )}
          </div>


          {/* City / State */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="address-city">City</Label>

              <Input
                id="address-city"
                {...form.register("business.address.city")}
                placeholder="Mumbai"
                aria-invalid={!!errors.business?.address?.city}
              />

              {errors.business?.address?.city && (
                <p className="text-xs text-destructive">
                  {errors.business.address.city.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address-state">State</Label>

              <Input
                id="address-state"
                {...form.register("business.address.state")}
                placeholder="Maharashtra"
                aria-invalid={!!errors.business?.address?.state}
              />

              {errors.business?.address?.state && (
                <p className="text-xs text-destructive">
                  {errors.business.address.state.message}
                </p>
              )}
            </div>
          </div>

          {/* Postal / Country */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="address-postal-code">Postal code</Label>

              <Input
                id="address-postal-code"
                {...form.register("business.address.postalCode")}
                placeholder="400001"
                aria-invalid={!!errors.business?.address?.postalCode}
              />

              {errors.business?.address?.postalCode && (
                <p className="text-xs text-destructive">
                  {errors.business.address.postalCode.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address-country">Country</Label>

              <Input
                id="address-country"
                {...form.register("business.address.country")}
                placeholder="India"
                aria-invalid={!!errors.business?.address?.country}
              />

              {errors.business?.address?.country && (
                <p className="text-xs text-destructive">
                  {errors.business.address.country.message}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-end border-t pt-5">
        <Button type="submit" disabled={isSubmitting} className="min-w-32 min-h-10">
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
