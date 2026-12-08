import { InvoiceItem, InvoiceTax } from "@/schemas/invoice";

function calculateLineItemTotal(item: InvoiceItem) {
  return item.quantity * item.unitPrice;
}

function calculateSubtotal(items: InvoiceItem[]) {
  return items.reduce(
    (subtotal, item) => subtotal + calculateLineItemTotal(item),
    0,
  );
}

type CalculateTaxOutput = {
  taxes: {
    taxName: string;
    taxRate: number;
    taxAmount: number;
  }[];
  taxAmount: number;
};

function calculateTax(
  taxes: InvoiceTax[],
  subtotal: number,
): CalculateTaxOutput {
  if (!taxes || taxes.length === 0) {
    return {
      taxes: [],
      taxAmount: 0,
    };
  }

  const calculatedTaxes = taxes.map((tax) => {
    if (tax.rate < 0) {
      throw new Error("Tax rate cannot be negative");
    }

    return {
      taxName: tax.label,
      taxRate: tax.rate,
      taxAmount: (subtotal * tax.rate) / 100,
    };
  });

  const taxAmount = calculatedTaxes.reduce(
    (total, tax) => total + tax.taxAmount,
    0,
  );

  return {
    taxes: calculatedTaxes,
    taxAmount,
  };
}

function calculateInvoice(
  items: InvoiceItem[],
  taxes: InvoiceTax[],
  amountPaid: number,
) {
  const subtotal = calculateSubtotal(items);

  const taxCalculation = calculateTax(taxes, subtotal);

  const total = subtotal + taxCalculation.taxAmount;

  const balanceDue = total - amountPaid;

  return {
    items,
    subtotal,
    taxes: taxCalculation.taxes,
    taxAmount: taxCalculation.taxAmount,
    total,
    amountPaid,
    balanceDue,
  };
}
