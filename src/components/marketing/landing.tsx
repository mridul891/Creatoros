import { DemoSection } from "./demo-section"
import { Faq } from "./faq"
import { FooterCTA } from "./footer-cta"
import { Hero } from "./hero"
import { IMG_INVOICING_SCREEN } from "./image-urls"
import { MadeFor } from "./made-for"
import { Nav } from "./nav"
import { Pricing } from "./pricing"
import { SplitSection } from "./split-section"
import { StatsSection } from "./stats-section"

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <Hero />
      <DemoSection />
      <MadeFor />

      <SplitSection
        eyebrow="AI invoice creation"
        title="Describe it. Invoice it."
        body="Type what you need in plain English — “Invoice Rahul for 3 days of consulting at ₹15,000/day.” AI structures the client, items, taxes, and totals in seconds."
        bullets={[
          "Plain-language requests become structured invoices",
          "Clients are found or created automatically",
          "Taxes and discounts applied for you",
          "Review and edit before anything is final",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="AI invoice creation"
      />

      <SplitSection
        eyebrow="Voice invoicing"
        title="Stop filling forms. Start talking."
        body="Say what you need out loud. No typing, no searching through fields — just describe the invoice naturally and review the result."
        img={IMG_INVOICING_SCREEN}
        imgAlt="Voice invoicing"
        bullets={[
          "Speak naturally, no rigid commands",
          "Transcribed and structured automatically",
          "Same review step as typed requests",
          "Perfect for invoicing on the go",
        ]}
        reverse
      />

      <SplitSection
        eyebrow="Smart client management"
        title="Never re-enter a client twice"
        body="Select an existing client or create a new one without repeatedly entering the same information. Details carry over to every future invoice."
        bullets={[
          "One-tap client selection",
          "New clients created inline",
          "Details reused across invoices",
          "No duplicate data entry",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Smart client management"
      />

      <SplitSection
        eyebrow="Professional invoices"
        title="Clean invoices, ready to share"
        body="Generate polished, professional invoices with your business details, line items, taxes, and payment terms — ready to download as PDF or share."
        img={IMG_INVOICING_SCREEN}
        imgAlt="Professional PDF invoices"
        bullets={[
          "Clean, professional formatting",
          "One-click PDF download",
          "Taxes, totals, and balances calculated",
          "Payment details included",
        ]}
        reverse
      />

      <SplitSection
        eyebrow="You stay in control"
        title="AI does the busywork. You decide."
        body="Invoices contain financial information, so nothing goes out without you. AI drafts, you review, edit, and confirm — trust is built into every step."
        bullets={[
          "Every AI draft is fully editable",
          "Full control in the manual builder",
          "Confirm before finalizing",
          "No autonomous sending, ever",
        ]}
        img={IMG_INVOICING_SCREEN}
        imgAlt="Review and control"
      />

      <StatsSection />
      <Pricing />
      <Faq />
      <FooterCTA />
    </div>
  )
}
