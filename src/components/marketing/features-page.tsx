import {
  Mic01Icon,
  PencilEdit02Icon,
  Robot01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { DIM } from "./constants"
import { IMG_INVOICING_SCREEN } from "./image-urls"
import { MarketingPageShell } from "./marketing-page-shell"
import { SplitSection } from "./split-section"
import { SubpageHero } from "./subpage-hero"
import { ValuePillars } from "./value-pillars"

export function FeaturesPage() {
  return (
    <MarketingPageShell>
      <SubpageHero
        eyebrow="Features"
        title="Everything you need to invoice in seconds"
        body="Type it, say it, or build it. Every feature is designed to remove friction from the most annoying part of running your business."
        primaryCta="Create your first invoice"
        secondaryCta="See how it works"
      />

      <ValuePillars
        eyebrow="Core capabilities"
        title="Built around how you actually work"
        body="No accounting degree required. Just tell the platform what you need — it handles the tedious parts while you stay in control."
        pillars={[
          {
            icon: <HugeiconsIcon icon={Robot01Icon} size={15} color={DIM} />,
            title: "AI invoice creation",
            body: "Describe the invoice in plain English and let AI structure the client, items, taxes, and totals.",
          },
          {
            icon: <HugeiconsIcon icon={Mic01Icon} size={15} color={DIM} />,
            title: "Voice invoicing",
            body: "Speak naturally instead of filling out forms. Transcribed, structured, and ready to review.",
          },
          {
            icon: (
              <HugeiconsIcon icon={PencilEdit02Icon} size={15} color={DIM} />
            ),
            title: "Full control",
            body: "AI drafts, you decide. Review, edit, and confirm every invoice before it's finalized.",
          },
        ]}
      />

      <SplitSection
        eyebrow="AI invoice creation"
        title="Describe it in plain English"
        body="“Create an invoice for Acme Technologies for a website redesign worth ₹75,000, with 18% GST, due in 15 days.” The platform understands, structures, and calculates — you review."
        bullets={[
          "Natural-language understanding",
          "Automatic totals, taxes, and discounts",
          "Smart client matching and creation",
          "Editable draft before finalizing",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Feature: AI invoice creation"
      />

      <SplitSection
        eyebrow="Voice invoicing"
        title="Invoice at the speed of speech"
        body="Say it out loud and get a structured invoice back. Ideal when you're between meetings, on-site, or just don't want to type."
        bullets={[
          "Natural speech input",
          "Automatic structuring",
          "Same review step as typed input",
          "Works wherever you work",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Feature: voice invoicing"
        reverse
      />

      <SplitSection
        eyebrow="Client management"
        title="Clients, without the repetition"
        body="Pick an existing client or create a new one inline. Information carries over so you never enter the same details twice."
        bullets={[
          "Inline client selection and creation",
          "Details reused on every invoice",
          "Business and client records stay linked",
          "Less typing, fewer mistakes",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Feature: client management"
      />

      <SplitSection
        eyebrow="Professional output"
        title="Invoices that look the part"
        body="Clean formatting, your business details, line items, taxes, payment terms, and notes — ready to download as PDF or share."
        bullets={[
          "Professional, on-brand layout",
          "PDF download in one click",
          "Taxes, discounts, and balances included",
          "Payment details on every invoice",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Feature: professional invoices"
        reverse
      />
    </MarketingPageShell>
  )
}
