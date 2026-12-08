import type { Metadata } from "next"
import { ProductPage } from "@/components/marketing/product-page"

export const metadata: Metadata = {
  title: "Product",
  description:
    "Explore how NotYetLaunched turns plain-language requests into professional invoices — type it, say it, or build it yourself. AI does the busywork, you stay in control.",
  alternates: {
    canonical: "/product",
  },
}

export default function ProductRoutePage() {
  return <ProductPage />
}
