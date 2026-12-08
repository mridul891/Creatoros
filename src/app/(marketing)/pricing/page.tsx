import type { Metadata } from "next"
import { PricingPage } from "@/components/marketing/pricing-page"

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Review NotYetLaunched pricing for freelancers, creators, consultants, agencies, and small businesses — and start creating professional invoices in seconds.",
  alternates: {
    canonical: "/pricing",
  },
}

export default function PricingRoutePage() {
  return <PricingPage />
}
