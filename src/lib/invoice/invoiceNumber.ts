function generateInvoiceNumber(invoiceDate: string, lastInvoiceNumber: string | null): string {
  const date = new Date(invoiceDate)
  const year = date.getFullYear().toString().slice(-2)
  const month = (date.getMonth() + 1).toString().padStart(2, "0")

  let nextInvoiceNumber = "001"
  if (lastInvoiceNumber) {
    const lastInvoiceParts = lastInvoiceNumber.split("-")
    if (lastInvoiceParts.length === 3) {
      const [lastYear, lastMonth, lastNumber] = lastInvoiceParts
      if (lastYear === year && lastMonth === month) {
        nextInvoiceNumber = (parseInt(lastNumber, 10) + 1).toString().padStart(3, "0")
      }
    }
  }

  return `${year}-${month}-${nextInvoiceNumber}`
}

export { generateInvoiceNumber }