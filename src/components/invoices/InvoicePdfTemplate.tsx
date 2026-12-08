import {
  Defs,
  Document,
  LinearGradient,
  Page,
  Rect,
  Stop,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import "@/lib/pdfFonts";
import type {
  InvoiceDetailData,
  InvoiceStatusValue,
} from "@/types/invoice";
import {
  formatInvoiceDate,
  formatInvoiceMoney,
} from "@/utils/invoiceCalculations";

/** Everything the PDF template needs (saved invoices and live editor drafts). */
export type InvoicePdfModel = Omit<
  InvoiceDetailData,
  "id" | "status" | "paidDate" | "createdAt" | "updatedAt"
> & {
  status?: InvoiceStatusValue;
};

const INK = "#101828";
const MUTED = "#667085";
const FAINT = "#98a2b3";
const LINE = "#eaecf0";
const CARD_BG = "#f8fafc";
const ACCENT = "#4f46e5";
const ACCENT_DEEP = "#7c3aed";

const STATUS_STYLES: Record<InvoiceStatusValue, { bg: string; fg: string }> = {
  Draft: { bg: "#eef1f4", fg: "#475467" },
  Sent: { bg: "#e0e9ff", fg: "#3538cd" },
  Paid: { bg: "#d3f0dd", fg: "#067647" },
  PartiallyPaid: { bg: "#fef0c7", fg: "#b54708" },
  Unpaid: { bg: "#fee4e2", fg: "#b42318" },
  Overdue: { bg: "#fee4e2", fg: "#b42318" },
  Archived: { bg: "#eef1f4", fg: "#475467" },
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 54,
    paddingHorizontal: 42,
    fontFamily: ["Inter", "Helvetica"],
    color: INK,
    fontSize: 9,
  },

  // ---------- Header ----------
  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brandName: {
    fontSize: 18,
    fontFamily: "Inter",
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
  brandLine: {
    fontSize: 8.5,
    color: MUTED,
    marginTop: 2,
    lineHeight: 1.5,
  },
  titleBlock: {
    alignItems: "flex-end",
  },
  title: {
    fontSize: 32,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: ACCENT,
    letterSpacing: 3,
  },
  titleSub: {
    fontSize: 8,
    color: MUTED,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginTop: 2,
  },
  statusPill: {
    marginTop: 7,
    paddingVertical: 3,
    paddingHorizontal: 11,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 8,
    fontFamily: "Inter",
    fontWeight: "bold",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  metaRow: {
    flexDirection: "row",
    marginTop: 14,
    backgroundColor: CARD_BG,
    borderRadius: 7,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  metaItem: {
    flexDirection: "row",
    marginRight: 24,
  },
  metaLabel: {
    fontSize: 8.5,
    color: MUTED,
    marginRight: 6,
  },
  metaValue: {
    fontSize: 8.5,
    fontFamily: "Inter",
    fontWeight: "bold",
  },

  // ---------- Parties ----------
  parties: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
  },
  partyCard: {
    flex: 1,
    backgroundColor: CARD_BG,
    borderRadius: 7,
    borderLeftWidth: 3,
    borderLeftColor: ACCENT,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  sectionLabel: {
    fontSize: 7.5,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: ACCENT,
    letterSpacing: 1.4,
    marginBottom: 5,
    textTransform: "uppercase",
  },
  partyName: {
    fontSize: 11,
    fontFamily: "Inter",
    fontWeight: "bold",
    marginBottom: 3,
  },
  partyLine: {
    fontSize: 8.5,
    color: "#344054",
    lineHeight: 1.5,
  },

  // ---------- Items ----------
  itemsBlock: {
    marginTop: 16,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: INK,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tableHeaderCell: {
    fontSize: 7.5,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  colItem: {
    flex: 1,
    paddingRight: 12,
  },
  colQty: {
    width: 40,
    textAlign: "right",
  },
  colRate: {
    width: 84,
    textAlign: "right",
  },
  colAmount: {
    width: 84,
    textAlign: "right",
  },
  itemName: {
    fontSize: 9.5,
    fontFamily: "Inter",
    fontWeight: "bold",
    marginBottom: 2,
  },
  itemDesc: {
    fontSize: 8,
    color: MUTED,
    lineHeight: 1.45,
  },
  cellText: {
    fontSize: 9,
  },
  cellAmount: {
    fontSize: 9,
    fontFamily: "Inter",
    fontWeight: "bold",
  },

  // ---------- Totals ----------
  totalsBlock: {
    marginLeft: "auto",
    width: 220,
    marginTop: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    fontSize: 9.5,
  },
  totalLabelMuted: {
    color: MUTED,
  },
  grandTotalCard: {
    backgroundColor: ACCENT,
    borderRadius: 7,
    marginTop: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  grandTotalText: {
    fontSize: 10,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  grandTotalAmount: {
    fontSize: 15,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: "#ffffff",
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  balanceText: {
    fontSize: 10,
    fontFamily: "Inter",
    fontWeight: "bold",
    color: ACCENT,
  },

  // ---------- Bottom ----------
  bottomSection: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  infoCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 7,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  kvRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  kvLabel: {
    fontSize: 8.5,
    color: MUTED,
    width: 82,
  },
  kvValue: {
    fontSize: 8.5,
    fontFamily: "Inter",
    fontWeight: "bold",
    flex: 1,
  },
  notesBlock: {
    marginTop: 14,
  },
  notesText: {
    fontSize: 8.5,
    color: "#344054",
    lineHeight: 1.55,
    marginBottom: 4,
  },
  termsLabel: {
    fontSize: 8.5,
    fontFamily: "Inter",
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 42,
    right: 42,
    borderTopWidth: 1,
    borderTopColor: LINE,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: FAINT,
  },
});

// Helvetica (WinAnsi) has no ₹ glyph — fall back to "Rs." so INR never renders blank.
function pdfMoney(amount: number, currency: string) {
  return formatInvoiceMoney(amount, currency).replace("₹", "Rs. ");
}

function partyLines(party: {
  addressLine?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
}): string[] {
  return [
    party.addressLine ?? "",
    [party.city, party.state, party.postalCode]
      .filter(Boolean)
      .join(", "),
    party.country ?? "",
    party.email ?? "",
    party.phone ?? "",
  ].filter((line) => line.trim());
}

function statusLabel(status: InvoiceStatusValue) {
  return status.replace(/([a-z])([A-Z])/g, "$1 $2").toUpperCase();
}

function GradientRule() {
  return (
    <Svg width="100%" height={3} style={{ marginTop: 12, marginBottom: 2 }}>
      <Defs>
        <LinearGradient id="brandRule" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor={ACCENT} />
          <Stop offset="100%" stopColor={ACCENT_DEEP} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="3" rx={1.5} fill="url(#brandRule)" />
    </Svg>
  );
}

export function InvoicePdfDocument({ invoice }: { invoice: InvoicePdfModel }) {
  const money = (amount: number) => pdfMoney(amount, invoice.currency);
  const status = invoice.status ?? "Draft";
  const statusStyle = STATUS_STYLES[status];

  const sellerLines = [
    ...partyLines(invoice.seller),
    invoice.seller.website,
    invoice.seller.taxId ? `Tax ID: ${invoice.seller.taxId}` : "",
  ].filter((line) => line?.trim());

  const customerLines = [
    ...partyLines(invoice.customer),
    invoice.customer.taxId ? `Tax ID: ${invoice.customer.taxId}` : "",
  ].filter((line) => line?.trim());

  const paymentRows = [
    ["Account name", invoice.paymentDetails.accountName],
    ["Account no.", invoice.paymentDetails.accountNumber],
    ["IFSC / SWIFT", invoice.paymentDetails.ifscOrSwift],
    ["Bank", invoice.paymentDetails.bankName],
    ["UPI / PayPal", invoice.paymentDetails.upiOrPaypal],
  ].filter(([, value]) => Boolean(value?.trim())) as Array<[string, string]>;

  const amountDue =
    invoice.balanceDue > 0 ? invoice.balanceDue : invoice.totals.total;

  return (
    <Document
      title={invoice.invoiceNumber || "Invoice"}
      author={invoice.seller.businessName || undefined}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.brandRow}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={styles.brandName}>
              {invoice.seller.businessName || invoice.seller.name || "Invoice"}
            </Text>
            {invoice.seller.email ? (
              <Text style={styles.brandLine}>{invoice.seller.email}</Text>
            ) : null}
            {invoice.seller.phone ? (
              <Text style={styles.brandLine}>{invoice.seller.phone}</Text>
            ) : null}
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.titleSub}>by NotYetLaunched</Text>
            <View
              style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}
            >
              <Text style={[styles.statusText, { color: statusStyle.fg }]}>
                {statusLabel(status)}
              </Text>
            </View>
          </View>
        </View>

        <GradientRule />

        <View style={styles.metaRow}>
          {invoice.invoiceNumber ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Invoice no.</Text>
              <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
            </View>
          ) : null}
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Issued</Text>
            <Text style={styles.metaValue}>
              {formatInvoiceDate(invoice.issuedAt)}
            </Text>
          </View>
          {invoice.dueDate ? (
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Due</Text>
              <Text style={styles.metaValue}>
                {formatInvoiceDate(invoice.dueDate)}
              </Text>
            </View>
          ) : null}
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Currency</Text>
            <Text style={styles.metaValue}>{invoice.currency}</Text>
          </View>
        </View>

        {/* Parties */}
        <View style={styles.parties}>
          <View style={styles.partyCard}>
            <Text style={styles.sectionLabel}>Billed from</Text>
            <Text style={styles.partyName}>
              {invoice.seller.businessName || invoice.seller.name || "-"}
            </Text>
            {sellerLines.map((line) => (
              <Text key={line} style={styles.partyLine}>
                {line}
              </Text>
            ))}
          </View>
          <View style={styles.partyCard}>
            <Text style={styles.sectionLabel}>Billed to</Text>
            <Text style={styles.partyName}>{invoice.customer.name || "-"}</Text>
            {customerLines.map((line) => (
              <Text key={line} style={styles.partyLine}>
                {line}
              </Text>
            ))}
          </View>
        </View>

        {/* Items */}
        <View style={styles.itemsBlock}>
          <View style={styles.tableHeader} minPresenceAhead={100}>
            <Text style={[styles.tableHeaderCell, styles.colItem]}>
              Description
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colRate]}>Rate</Text>
            <Text style={[styles.tableHeaderCell, styles.colAmount]}>
              Amount
            </Text>
          </View>
          {invoice.items.map((item) => (
            <View key={item.id} style={styles.tableRow} wrap={false}>
              <View style={styles.colItem}>
                <Text style={styles.itemName}>{item.name || "-"}</Text>
                {item.description ? (
                  <Text style={styles.itemDesc}>{item.description}</Text>
                ) : null}
              </View>
              <Text style={[styles.cellText, styles.colQty]}>
                {item.quantity}
              </Text>
              <Text style={[styles.cellText, styles.colRate]}>
                {money(item.unitPrice)}
              </Text>
              <Text style={[styles.cellAmount, styles.colAmount]}>
                {money(item.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsBlock} wrap={false}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabelMuted}>Subtotal</Text>
            <Text>{money(invoice.totals.subtotal)}</Text>
          </View>
          {invoice.taxRate > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelMuted}>
                {invoice.taxLabel || "Tax"} ({invoice.taxRate}%)
              </Text>
              <Text>{money(invoice.totals.taxAmount)}</Text>
            </View>
          ) : null}
          <View style={styles.grandTotalCard}>
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalText}>Total due</Text>
              <Text style={styles.grandTotalAmount}>
                {money(invoice.totals.total)}
              </Text>
            </View>
          </View>
          {invoice.amountPaid > 0 ? (
            <View>
              <View style={[styles.totalRow, { marginTop: 6 }]}>
                <Text style={styles.totalLabelMuted}>Amount paid</Text>
                <Text>{money(invoice.amountPaid)}</Text>
              </View>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceText}>Balance due</Text>
                <Text style={styles.balanceText}>
                  {money(invoice.balanceDue)}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        {/* Payment + reference */}
        <View style={styles.bottomSection} wrap={false}>
          <View style={styles.infoCard}>
            <Text style={styles.sectionLabel}>How to pay</Text>
            {paymentRows.length === 0 ? (
              <Text style={styles.partyLine}>Details on request.</Text>
            ) : null}
            {paymentRows.map(([label, value]) => (
              <View key={label} style={styles.kvRow}>
                <Text style={styles.kvLabel}>{label}</Text>
                <Text style={styles.kvValue}>{value}</Text>
              </View>
            ))}
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.sectionLabel}>Reference</Text>
            {invoice.invoiceNumber ? (
              <View style={styles.kvRow}>
                <Text style={styles.kvLabel}>Invoice</Text>
                <Text style={styles.kvValue}>{invoice.invoiceNumber}</Text>
              </View>
            ) : null}
            {invoice.dueDate ? (
              <View style={styles.kvRow}>
                <Text style={styles.kvLabel}>Due date</Text>
                <Text style={styles.kvValue}>
                  {formatInvoiceDate(invoice.dueDate)}
                </Text>
              </View>
            ) : null}
            <View style={styles.kvRow}>
              <Text style={styles.kvLabel}>Amount</Text>
              <Text style={styles.kvValue}>{money(amountDue)}</Text>
            </View>
          </View>
        </View>

        {/* Notes & terms */}
        {invoice.notes || invoice.terms ? (
          <View style={styles.notesBlock}>
            {invoice.notes ? (
              <Text style={styles.notesText}>{invoice.notes}</Text>
            ) : null}
            {invoice.terms ? (
              <Text style={styles.notesText}>
                <Text style={styles.termsLabel}>Terms: </Text>
                {invoice.terms}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.footer} fixed>
          <Text>
            Invoices, without the paperwork. |{" "}
            {[invoice.seller.businessName, invoice.seller.email]
              .filter(Boolean)
              .join("  |  ")}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}