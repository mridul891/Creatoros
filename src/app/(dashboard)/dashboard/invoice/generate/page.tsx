import type { Metadata } from "next";
import Link from "next/link";

import { RecentInvoicesList } from "@/components/invoices/RecentInvoicesList";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/lib/auth/require-user";
import { listRecentInvoices } from "@/server/invoiceService";

export const metadata: Metadata = {
  title: "Generate Invoice with AI",
  alternates: {
    canonical: "/dashboard/invoice/generate",
  },
};

export default async function GenerateInvoicePage() {
  const { userId } = await requireUser();
  const recentInvoices = await listRecentInvoices(userId);

  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-4 py-7 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-1">
        <Button
          asChild
          variant="ghost"
          size="xs"
          className="w-fit text-muted-foreground"
        >
          <Link href="/dashboard/invoice">← Back to invoices</Link>
        </Button>
        <h1 className="font-bold text-2xl tracking-[-0.03em]">
          Describe it. Invoice it.
        </h1>
        <p className="text-muted-foreground text-sm leading-[1.7]">
          Type or say what you need — AI turns it into a professional invoice
          you review before sending.
        </p>
      </header>

      <Separator />

      <main className="flex flex-col gap-6">
        <section className="rounded-xl border border-dashed p-6 text-center">
          <h2 className="font-semibold tracking-[-0.01em]">
            AI invoice generation is coming soon
          </h2>
          <p className="mx-auto mt-1 max-w-[460px] text-muted-foreground text-sm leading-[1.7]">
            Soon you&apos;ll be able to type or speak a request like
            &ldquo;Invoice Acme for a logo design, ₹25,000 with 18% GST, due
            next Friday&rdquo; and get a ready-to-review invoice. For now, use
            the manual builder.
          </p>
          <Button asChild className="mt-4">
            <Link href="/dashboard/invoice/new">Build an invoice manually</Link>
          </Button>
        </section>

        <RecentInvoicesList invoices={recentInvoices} />
      </main>
    </div>
  );
}
