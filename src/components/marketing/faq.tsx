import { WRAP_CLASS } from "./constants"

const FAQS = [
  {
    q: "How does AI invoice creation work?",
    a: "Describe what you need in plain language — the client, the work, the amount, taxes, and due date. The platform extracts the details, finds or creates the client, calculates totals, and presents a structured invoice for your review.",
  },
  {
    q: "Can I use voice input instead of typing?",
    a: "Yes. Speak your invoice details naturally and the platform transcribes and structures them the same way as typed input. No typing, no searching through fields.",
  },
  {
    q: "Do I have to use AI, or can I enter everything manually?",
    a: "You choose how you create. The traditional builder gives you complete control over every field — AI is there to remove friction, not to replace you.",
  },
  {
    q: "Can I edit the invoice before it's finalized?",
    a: "Always. AI gets you started, but you review and edit everything before generating the final invoice. Nothing goes out without your confirmation.",
  },
  {
    q: "Does it handle taxes and discounts?",
    a: "Yes. Mention taxes like GST or VAT and discounts in your request, or set them in the builder. Totals, tax amounts, and balances are calculated automatically.",
  },
  {
    q: "What do I get as the final output?",
    a: "A clean, professional invoice ready to download as a PDF or share with your client — with your business details, line items, taxes, payment terms, and notes.",
  },
  {
    q: "Who is this for?",
    a: "Freelancers, creators, consultants, developers, designers, agencies, and small businesses — anyone who wants invoicing to feel effortless instead of like paperwork.",
  },
]

export function Faq() {
  return (
    <section className="border-border border-t bg-background py-16 sm:py-20 lg:py-24">
      <div className={WRAP_CLASS}>
        <div className="mb-10 max-w-[620px] sm:mb-12">
          <p className="mb-4 font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.12em]">
            FAQ
          </p>
          <h2 className="mb-4 text-balance font-semibold text-[clamp(28px,4vw,40px)] text-foreground tracking-[-0.035em]">
            Questions, answered
          </h2>
          <p className="m-0 text-pretty text-[15px] text-muted-foreground leading-[1.7]">
            Everything you need to know about creating invoices at the speed of
            conversation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
          {FAQS.map((faq) => (
            <div key={faq.q} className="bg-card px-6 py-6 sm:px-7">
              <h3 className="mb-2 font-semibold text-[15px] text-foreground tracking-tight">
                {faq.q}
              </h3>
              <p className="m-0 text-[13px] text-muted-foreground leading-[1.7] sm:text-[14px]">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
