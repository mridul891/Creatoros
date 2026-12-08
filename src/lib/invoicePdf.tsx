import { pdf } from "@react-pdf/renderer";
import { useEffect, useRef, useState } from "react";
import {
  InvoicePdfDocument,
  type InvoicePdfModel,
} from "@/components/invoices/InvoicePdfTemplate";

/** Render the shared template to a Blob entirely in the browser. */
export async function renderInvoicePdfBlob(
  model: InvoicePdfModel
): Promise<Blob> {
  return pdf(<InvoicePdfDocument invoice={model} />).toBlob();
}

export function createPdfObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokePdfObjectUrl(url: string): void {
  URL.revokeObjectURL(url);
}

export function invoicePdfFileName(value: string): string {
  const safe = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${safe || "invoice"}.pdf`;
}

export async function downloadPdfBlob(
  blob: Blob | null,
  filename: string
): Promise<void> {
  if (!blob) {
    throw new Error("PDF is not ready yet.");
  }

  const url = createPdfObjectUrl(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    setTimeout(() => revokePdfObjectUrl(url), 5000);
  }
}

/** Tiny debounce with cancel — avoids a lodash dependency. */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  waitMs: number
) {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const call = (...args: Args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  };
  call.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };

  return call;
}

type PreviewableForm = {
  customer: { name: string };
  // PDF model items carry their text in `name`; `description` is always "".
  items: Array<{ name: string; quantity: number }>;
};

/** Same rules as submit: invalid intermediate states never reach the renderer. */
export function isPreviewableForm(values: PreviewableForm): boolean {
  if (!values.customer.name.trim()) return false;
  return values.items.some(
    (item) => item.name.trim() && Number(item.quantity) > 0
  );
}

/**
 * Renders `model` to an object URL, revoking the previous one.
 * Pass null to clear. Safe to call on every render — only identity
 * changes of `model` trigger a re-render of the PDF.
 */
export function usePdfPreviewUrl(model: InvoicePdfModel | null) {
  const [url, setUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!model) {
      setUrl(null);
      return;
    }

    setRendering(true);
    setError(null);

    renderInvoicePdfBlob(model)
      .then((blob) => {
        if (cancelled) return;
        if (urlRef.current) revokePdfObjectUrl(urlRef.current);
        const next = createPdfObjectUrl(blob);
        urlRef.current = next;
        setUrl(next);
        setRendering(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Could not render the PDF preview.");
        setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [model]);

  useEffect(
    () => () => {
      if (urlRef.current) revokePdfObjectUrl(urlRef.current);
    },
    []
  );

  return { url, rendering, error };
}
