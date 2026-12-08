"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  debounce,
  downloadPdfBlob,
  invoicePdfFileName,
  isPreviewableForm,
  renderInvoicePdfBlob,
  usePdfPreviewUrl,
} from "@/lib/invoicePdf";
import type { InvoicePdfModel } from "@/components/invoices/InvoicePdfTemplate";
import { getInvoiceById } from "@/app/actions/invoiceActions";

const PREVIEW_DEBOUNCE_MS = 800;
const PAGE_PADDING = 36;

function PdfPages({ url }: { url: string }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [container]);

  const pageWidth =
    width <= 0 ? 600 - PAGE_PADDING : Math.max(width - PAGE_PADDING, 200);

  useEffect(()=>{
    const data =  getInvoiceById("4bcaf5a5-c183-4bef-9e98-44ee4ff71f7e");
    console.log("Invoice data:", data);
  }, []);
  return (
    <div ref={setContainer} className="flex justify-center">
      <Document
        file={url}
        loading={null}
        onLoadSuccess={({ numPages: count }) => setNumPages(count)}
        onLoadError={() => setLoadError(true)}
        className="flex max-h-full w-full flex-col items-center gap-4 overflow-y-scroll py-[18px]"
      >
        {!loadError &&
          Array.from({ length: numPages }, (_, index) => (
            <Page
              // biome-ignore lint/suspicious/noArrayIndexKey: page numbers are stable identifiers
              key={`page_${index + 1}`}
              pageNumber={index + 1}
              width={width > 640 ? 640 - PAGE_PADDING : pageWidth}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          ))}
      </Document>
      {loadError ? (
        <p className="px-4 py-6 text-destructive text-xs">
          Could not display the preview. Your data is safe — keep editing.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Client-side PDF preview. Accepts the current invoice model, waits for
 * typing to settle, skips identical/invalid states, and renders the PDF
 * entirely in the browser — no server round-trip. Invalid intermediate
 * input keeps the last good render on screen.
 */
export function InvoicePdfPreview({
  model,
  filename,
  showDownload = true,
}: {
  model: InvoicePdfModel | null;
  filename: string;
  showDownload?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [renderModel, setRenderModel] = useState<InvoicePdfModel | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const lastKeyRef = useRef<string>("");
  const debouncedRef = useRef<{
    (model: InvoicePdfModel | null): void;
    cancel: () => void;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!debouncedRef.current) {
      debouncedRef.current = debounce((next: InvoicePdfModel | null) => {
        if (!next || !isPreviewableForm(next)) return;
        const key = JSON.stringify(next);
        if (key === lastKeyRef.current) return;
        lastKeyRef.current = key;
        setRenderModel(next);
      }, PREVIEW_DEBOUNCE_MS);
    }

    debouncedRef.current(model);

    return () => {
      debouncedRef.current?.cancel();
    };
  }, [model]);

  const { url, rendering, error } = usePdfPreviewUrl(renderModel);

  async function handleDownload() {
    if (!renderModel) return;
    setIsDownloading(true);
    try {
      const blob = await renderInvoicePdfBlob(renderModel);
      await downloadPdfBlob(blob, invoicePdfFileName(filename));
      toast.success("Invoice PDF downloaded.");
    } catch {
      toast.error("Could not generate the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  if (!mounted) {
    return <Skeleton className="h-[720px] w-full rounded-xl" />;
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <p className="font-medium text-muted-foreground text-xs">
          {error
            ? "Preview unavailable"
            : rendering
              ? "Rendering preview…"
              : "Live PDF preview"}
        </p>
        {showDownload ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleDownload}
            disabled={!renderModel || isDownloading}
          >
            {isDownloading ? "Preparing…" : "Download PDF"}
          </Button>
        ) : null}
      </div>

      <div className="bg-muted/40">
        {error ? (
          <p className="px-4 py-6 text-center text-destructive text-xs">
            {error}
          </p>
        ) : !url ? (
          <div className="flex h-[720px] items-center justify-center text-muted-foreground text-sm">
            {renderModel
              ? "Rendering preview…"
              : "Fill in the customer and at least one item to preview."}
          </div>
        ) : (
          // Keyed by URL so page state resets for each new render.
          <PdfPages key={url} url={url} />
        )}
      </div>
    </div>
  );
}
