import { ArrowRight02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { ImageWithFallback } from "@/components/shared/ImageWithFallback"
import { WRAP_CLASS } from "./constants"
import { IMG_HERO } from "./image-urls"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background pt-24 pb-0 sm:pt-28 lg:pt-32">
      {/* bg.png as decorative background, fading into the page */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] sm:h-[680px] lg:h-[980px]">
        <Image
          src="/bg.png"
          alt=""
          aria-hidden
          loading="eager"
          width={1200}
          height={1080}
          className="object-cover object-top w-full h-full opacity-65"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.35)_0%,transparent_45%,var(--background)_96%)]" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent_0%,var(--background)_100%)]" />
      </div>

      <div className="pointer-events-none absolute top-[-220px] left-1/2 h-[460px] w-[620px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_0%,rgba(32,97,238,0.06)_0%,transparent_65%)] sm:top-[-300px] sm:h-[600px] sm:w-[900px]" />

      <div className={`${WRAP_CLASS} relative text-center`}>
        <div className="mb-7 inline-flex items-center gap-[7px] rounded-full border border-border bg-muted px-[14px] py-[5px] sm:mb-9">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
          <span className="text-muted-foreground text-xs">
            Just tell us what to invoice
          </span>
        </div>

        <h1 className="mx-auto mb-5 max-w-[820px] font-medium text-[clamp(30px,8vw,60px)] text-foreground leading-[1.02] tracking-[-0.045em] sm:mb-6 sm:leading-none">
          Invoices, <br />
          without the <span className="text-primary italic">paperwork.</span>
        </h1>

        <p className="mx-auto mb-8 max-w-[560px] text-[16px] text-muted-foreground leading-[1.65] tracking-[-0.015em] sm:mb-10 sm:text-[18px]">
          From idea to invoice in seconds. Type it, say it, or build it — AI
          handles the busywork, you stay in control.
        </p>

        <div className="mb-12 flex flex-col items-center justify-center gap-3 sm:mb-14 sm:flex-row">
          <Link
            href="/login"
            className="flex items-center gap-[7px] rounded-lg bg-primary px-5 py-3 font-semibold text-[14px] text-primary-foreground tracking-[-0.02em] no-underline shadow-md transition-all hover:bg-primary/90 hover:shadow-lg sm:px-[26px] sm:text-[15px]"
          >
            Create your first invoice <HugeiconsIcon icon={ArrowRight02Icon} size={15} />
          </Link>
          <Link
            href="#demo"
            className="flex items-center gap-[7px] rounded-lg border border-border bg-background px-5 py-3 font-medium text-[14px] text-foreground no-underline transition-colors hover:bg-muted sm:px-[26px] sm:text-[15px]"
          >
            See how it works
          </Link>
        </div>
      </div>

      <div className={`${WRAP_CLASS} relative max-w-[1200px] py-8 sm:py-10`}>
        <div className="pointer-events-none absolute top-[10%] left-1/2 z-0 h-[220px] w-[85%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(32,97,238,0.08)_0%,transparent_70%)] sm:h-[300px] sm:w-[70%]" />
        <div className="relative z-1 overflow-hidden rounded-xl border border-border bg-card shadow-2xl ring-1 ring-black/5">
          <ImageWithFallback
            src={IMG_HERO}
            alt="Invoice created from a plain-language request"
            className="block w-full"
          />
        </div>
      </div>
    </section>
  )
}
