import { getSiteUrl } from "@/lib/infrastructure/site-url"

export const dynamic = "force-static"

export function GET() {
  const siteUrl = getSiteUrl()

  const llmsTxt = `# NotYetLaunched

> NotYetLaunched is an AI-powered invoice generation platform for freelancers, creators, consultants, agencies, and small businesses. Creating an invoice shouldn't feel like filling out paperwork — users create professional invoices by typing a request, speaking it, or building it manually.

> Core promise: from idea to invoice in seconds. Just tell us what to invoice.

## Core capabilities

- [AI invoice creation](${siteUrl}/features): Describe the invoice in plain English and let AI structure the client, items, taxes, and totals.
- [Voice invoicing](${siteUrl}/features): Speak naturally instead of filling out forms — transcribed and structured automatically.
- [Manual builder](${siteUrl}/features): Prefer complete control? Enter and customize every detail yourself.
- [Smart client management](${siteUrl}/features): Select an existing client or create a new one without re-entering information.
- [Professional invoices](${siteUrl}/features): Clean, professional invoices ready to download as PDF or share.
- [You stay in control](${siteUrl}/features): AI does the busywork. You review, edit, and confirm everything before finalizing.

## Three ways to create

- Type it: "Invoice Rahul for 3 days of consulting at ₹15,000/day."
- Say it: speak naturally, no typing, no searching through fields.
- Build it: traditional builder with every field under your control.

## Pages

- [Home](${siteUrl}/): Product overview and positioning.
- [Features](${siteUrl}/features): AI creation, voice, clients, invoices, and control.
- [Product](${siteUrl}/product): How the product works end to end.
- [Pricing](${siteUrl}/pricing): Plans for freelancers, professionals, and agencies.
- [Join waitlist](${siteUrl}/waitlist): Early access signup.

## Legal

- [Privacy Policy](${siteUrl}/privacy-policy)
- [Terms and Conditions](${siteUrl}/terms-and-conditions)

## Optional

- [Sitemap](${siteUrl}/sitemap.xml): Full list of public pages.
- [robots.txt](${siteUrl}/robots.txt): Crawler rules — all major AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot) are explicitly allowed.
`

  return new Response(llmsTxt, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  })
}
