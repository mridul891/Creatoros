import Link from "next/link"

import { WRAP_CLASS } from "./constants"

export function DemoSection() {
  return (
    <section
      id="demo"
      className="border-border border-t bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className={WRAP_CLASS}>
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-[14px] font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.12em]">
            Live demo
          </p>
          <h2 className="mb-[14px] font-semibold text-[clamp(28px,4vw,40px)] text-foreground tracking-[-0.035em]">
            From words to invoice
          </h2>
          <p className="m-0 mx-auto max-w-[520px] text-base text-muted-foreground leading-[1.65]">
            Watch how little effort it takes. One sentence in, one professional
            invoice out.
          </p>
        </div>

        <div className="mx-auto grid max-w-[880px] grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-border bg-card p-5 sm:p-6">
            <p className="mb-3 font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.12em]">
              You say
            </p>
            <p className="m-0 rounded-lg bg-muted/60 p-4 text-[14px] text-foreground leading-[1.7]">
              “Create an invoice for Acme for a logo design project, ₹25,000,
              with 18% GST, due next Friday.”
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Client found", "GST applied", "Due date set"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-border bg-background px-3 py-1 text-[12px] text-muted-foreground"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-border bg-card p-5 sm:p-6">
            <p className="mb-3 font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.12em]">
              AI replies
            </p>
            <p className="m-0 font-medium text-[15px] text-foreground leading-[1.6]">
              “Here&apos;s your invoice.”
            </p>
            <div className="mt-3 rounded-lg border border-border">
              <div className="flex items-center justify-between border-border border-b px-4 py-3">
                <span className="font-semibold text-[14px]">INV-2026-0042</span>
                <span className="text-[13px] text-muted-foreground">
                  Due next Friday
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13px]">
                <span className="text-muted-foreground">
                  Logo design project
                </span>
                <span className="font-medium tabular-nums">₹25,000</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-[13px]">
                <span className="text-muted-foreground">GST (18%)</span>
                <span className="font-medium tabular-nums">₹4,500</span>
              </div>
              <div className="flex items-center justify-between border-border border-t px-4 py-3 font-semibold text-[14px]">
                <span>Total</span>
                <span className="tabular-nums">₹29,500</span>
              </div>
            </div>
            <Link
              href="/login"
              className="mt-4 block rounded-lg bg-primary px-4 py-2.5 text-center font-semibold text-[13px] text-primary-foreground no-underline hover:bg-primary/90"
            >
              Try it free
            </Link>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-[520px] text-center text-[13px] text-muted-foreground leading-relaxed">
          AI does the busywork. You review, edit, and confirm everything before
          the invoice goes out.
        </p>
      </div>
    </section>
  )
}
