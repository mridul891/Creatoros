import { ChartIcon, LinkIcon, ShieldIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { DIM } from "./constants"
import { IMG_INVOICING_SCREEN } from "./image-urls"
import { MadeFor } from "./made-for"
import { MarketingPageShell } from "./marketing-page-shell"
import { SplitSection } from "./split-section"
import { StatsSection } from "./stats-section"
import { SubpageHero } from "./subpage-hero"
import { ValuePillars } from "./value-pillars"
import { WideSection } from "./wide-section"

export function ProductPage() {
  return (
    <MarketingPageShell>
      <SubpageHero
        eyebrow="Product"
        title="Creating an invoice shouldn't feel like paperwork"
        body="Tell the platform what you need — by typing, speaking, or building it yourself. It handles understanding, structuring, calculating, and formatting. You review and send."
        primaryCta="Create your first invoice"
        secondaryCta="See how it works"
      />

      <ValuePillars
        eyebrow="Built for outcomes"
        title="Fast by design, controlled by you"
        body="AI does the busywork — understanding the request, structuring the invoice, finding the client, doing the math. You stay in control of the final result."
        pillars={[
          {
            icon: <HugeiconsIcon icon={LinkIcon} size={15} color={DIM} />,
            title: "Effortless input",
            body: "Type a sentence or say it out loud. The fastest way from intent to invoice you've ever used.",
          },
          {
            icon: <HugeiconsIcon icon={ChartIcon} size={15} color={DIM} />,
            title: "Accurate output",
            body: "Totals, taxes, discounts, and balances calculated automatically — formatted professionally.",
          },
          {
            icon: <HugeiconsIcon icon={ShieldIcon} size={15} color={DIM} />,
            title: "Trusted control",
            body: "Review and edit everything before finalizing. Nothing financial goes out without your sign-off.",
          },
        ]}
      />

      <MadeFor />

      <WideSection
        eyebrow="How it works"
        title="From words to invoice in three steps"
        body="The whole experience is designed to feel significantly faster than traditional invoice creation."
        img={IMG_INVOICING_SCREEN}
        imgAlt="How AI invoicing works"
        cols={[
          {
            label: "1. Tell us",
            desc: "Type or say what you need — client, work, amount, taxes, due date.",
          },
          {
            label: "2. Review",
            desc: "AI structures everything into a clean draft you can edit freely.",
          },
          {
            label: "3. Send",
            desc: "Download a professional PDF or share it — totals and formatting handled.",
          },
          {
            label: "Repeat",
            desc: "Clients and details are remembered, so the next invoice is even faster.",
          },
        ]}
      />

      <SplitSection
        eyebrow="For independents"
        title="Made for how you work"
        body="Freelancers, creators, consultants, developers, designers, agencies, and small businesses — if paperwork slows you down, this is for you."
        bullets={[
          "No accounting software learning curve",
          "Professional output from casual input",
          "Client details remembered",
          "Back to real work in seconds",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Built for independent professionals"
        reverse
      />

      <SplitSection
        eyebrow="Manual builder"
        title="Prefer to build it yourself?"
        body="The traditional builder gives you complete control over every detail — business info, client, items, taxes, discounts, payments, notes, and terms."
        bullets={[
          "Every field editable",
          "Live preview as you type",
          "Taxes and discounts your way",
          "Professional PDF when you're done",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Manual invoice builder"
      />

      <StatsSection />
    </MarketingPageShell>
  )
}
