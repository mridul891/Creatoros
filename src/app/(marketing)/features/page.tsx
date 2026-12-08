import type { Metadata } from "next"
import { FeaturesPage } from "@/components/marketing/features-page"

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore NotYetLaunched features: AI invoice creation, voice invoicing, smart client management, professional PDF invoices, and a manual builder with full control.",
  alternates: {
    canonical: "/features",
  },
}

export default function FeaturesRoutePage() {
  return <FeaturesPage />
}
