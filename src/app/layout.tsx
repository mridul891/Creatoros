import type { Metadata } from "next"
import { DM_Sans, Space_Grotesk } from "next/font/google"
import "./globals.css"
import { GoogleAnalytics } from "@next/third-parties/google"
import { ThemeProvider } from "@/components/shared/ThemeProvider"
import { Toaster } from "@/components/ui/sonner"
import MsClarity from "@/lib/infrastructure/ms-clarity"
import { cn } from "@/lib/utils"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
})

const siteUrl = "https://www.notyetlaunched.xyz"
const siteName = "NotYetLaunched"
const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_ID

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "NotYetLaunched — AI Invoice Generator: Just Tell Us What to Invoice",
    template: "%s | NotYetLaunched",
  },
  description:
    "NotYetLaunched turns a simple request into a professional invoice. Type it, say it, or build it — AI handles the busywork while you stay in control. From idea to invoice in seconds.",
  applicationName: siteName,
  category: "Business Software",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  keywords: [
    // Primary keywords
    "AI invoice generator",
    "invoice generator for freelancers",
    "voice invoicing",
    "create invoice from text",
    "freelancer invoicing app",
    "invoice maker for small business",
    // Secondary keywords
    "consultant invoice generator",
    "creator invoice generator",
    "agency invoicing software",
    "GST invoice generator",
    "professional invoice PDF",
    "simple invoicing app",
    // Long-tail keywords
    "create an invoice by describing it",
    "generate invoice with AI",
    "invoices without paperwork",
    "fastest way to create an invoice",
    "invoice generator with tax calculation",
    "how to create a professional invoice quickly",
    // Entity / semantic keywords
    "freelancer",
    "creator",
    "consultant",
    "agency",
    "small business",
    "independent professional",
    "invoice",
    "payment",
    "GST",
    "VAT",
  ],
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName,
    title:
      "NotYetLaunched — AI Invoice Generator: Just Tell Us What to Invoice",
    description:
      "From idea to invoice in seconds. Type it, say it, or build it — AI handles the busywork while you stay in control.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "NotYetLaunched — AI Invoice Generator: Just Tell Us What to Invoice",
    description:
      "Describe it. Invoice it. Create professional invoices at the speed of conversation.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/logo.svg`,
      description:
        "NotYetLaunched is an AI-powered invoice generator for freelancers, creators, consultants, agencies, and small businesses.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: siteName,
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: "en-US",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#app`,
      name: siteName,
      url: siteUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "NotYetLaunched turns plain-language requests into professional invoices. Type it, say it, or build it — AI handles structuring, calculations, and formatting while you stay in control.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: "Simple invoicing for freelancers and small businesses",
      },
      audience: {
        "@type": "Audience",
        audienceType:
          "Freelancers, creators, consultants, developers, designers, agencies, small businesses",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I create an invoice with AI?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Describe what you need in plain language — client, work, amount, taxes, and due date. NotYetLaunched structures it into a professional invoice you review before finalizing.",
          },
        },
        {
          "@type": "Question",
          name: "Can I create an invoice with my voice?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Speak your invoice details naturally and the platform transcribes and structures them into a ready-to-review invoice.",
          },
        },
        {
          "@type": "Question",
          name: "Can I create invoices manually without AI?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. The manual invoice builder gives you complete control over every field — business details, client, items, taxes, discounts, payments, notes, and terms.",
          },
        },
        {
          "@type": "Question",
          name: "Can I edit an AI-generated invoice before sending it?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Always. AI drafts the invoice, but you review, edit, and confirm everything before it is finalized. Nothing goes out without your approval.",
          },
        },
        {
          "@type": "Question",
          name: "Does it handle taxes like GST and VAT?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Mention taxes and discounts in your request or set them in the builder — totals, tax amounts, and balances are calculated automatically.",
          },
        },
        {
          "@type": "Question",
          name: "Who is NotYetLaunched for?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Freelancers, creators, consultants, developers, designers, agencies, and small businesses who want invoicing to feel effortless instead of like paperwork.",
          },
        },
      ],
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(spaceGrotesk.variable, dmSans.variable, "font-sans")}
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster richColors />
        <MsClarity />
      </body>
      {googleAnalyticsId ? <GoogleAnalytics gaId={googleAnalyticsId} /> : null}
    </html>
  )
}
