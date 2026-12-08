"use client";

import { pdfjs } from "react-pdf";
import type { ReactNode } from "react";

// The worker bundle is copied into /public by the build/postinstall script
// (see package.json) so this stays a plain static URL — no import.meta
// asset handling, which breaks the server-layer build.
if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

export function PdfWorkerSetup({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
