import {
  Mic01Icon,
  PencilEdit02Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { DIM, WRAP_CLASS } from "./constants"

export function MadeFor() {
  const cards = [
    {
      icon: <HugeiconsIcon icon={PencilEdit02Icon} size={15} color={DIM} />,
      eyebrow: "Type it",
      title: "Describe it in plain language",
      desc: "“Invoice Rahul for 3 days of consulting at ₹15,000/day.” AI turns your words into a structured invoice.",
    },
    {
      icon: <HugeiconsIcon icon={Mic01Icon} size={15} color={DIM} />,
      eyebrow: "Say it",
      title: "Just say what you need",
      desc: "No typing. No hunting through fields. Speak naturally and get a ready-to-review invoice back.",
    },
    {
      icon: <HugeiconsIcon icon={SparklesIcon} size={15} color={DIM} />,
      eyebrow: "Build it",
      title: "Prefer complete control",
      desc: "Use the traditional builder to enter and customize every detail yourself. Every field, your way.",
    },
  ]

  return (
    <section className="border-border border-t bg-background py-16 sm:py-20 lg:py-24">
      <div className={WRAP_CLASS}>
        <div className="mb-10 sm:mb-12">
          <p className="mb-[14px] font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.12em]">
            Three ways to create
          </p>
          <h2 className="mb-[14px] font-semibold text-[clamp(28px,4vw,40px)] text-foreground tracking-[-0.035em]">
            You choose how you create
          </h2>
          <p className="m-0 max-w-[480px] text-base text-muted-foreground leading-[1.65]">
            Creating an invoice should be as easy as telling someone what you
            need. Pick the way that feels most natural.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          {cards.map((card, index) => (
            <div
              key={index}
              className="flex h-full flex-col bg-card px-5 pt-6 pb-5 sm:px-7 sm:pt-8 sm:pb-6"
            >
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-border bg-muted">
                    {card.icon}
                  </div>
                  <span className="font-medium text-[11px] text-muted-foreground tracking-[0.04em]">
                    {card.eyebrow}
                  </span>
                </div>
                <h3 className="mb-2.5 font-semibold text-[16px] text-foreground tracking-tight sm:text-[17px]">
                  {card.title}
                </h3>
                <p className="m-0 text-[13px] text-muted-foreground leading-[1.65] sm:text-[14px]">
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
