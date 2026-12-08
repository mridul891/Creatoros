import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function InvoiceEmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
        <h2 className="font-semibold text-lg tracking-[-0.01em]">
          No rate card yet
        </h2>
        <p className="max-w-[420px] text-muted-foreground text-sm leading-[1.7]">
          AI invoice generation is coming soon. For now, create invoices
          manually with the full builder.
        </p>
        <Button asChild>
          <Link href="/dashboard/invoice/new">Create an invoice</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
