"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CaretLeft,
  CaretRight,
  DownloadSimple,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  ArrowsOutLineHorizontal,
} from "@phosphor-icons/react";
import { downloadPdfBlob } from "@/lib/pdfReport";

interface PdfPreviewModalProps {
  open: boolean;
  pdfUrl: string | null;
  title: string;
  filename?: string;
  onClose: () => void;
}

export default function PdfPreviewModal({
  open,
  pdfUrl,
  title,
  filename = "SAKHI_Health_Report.pdf",
  onClose,
}: PdfPreviewModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState<number>(1);
  const [fitWidth, setFitWidth] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);

  // Load PDF document via pdfjs-dist when pdfUrl changes
  useEffect(() => {
    if (!open || !pdfUrl) {
      setPdfDoc(null);
      setNumPages(0);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setCurrentPage(1);

    (async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
        const doc = await loadingTask.promise;
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Could not load PDF preview.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, pdfUrl]);

  // Render all pages onto canvases whenever pdfDoc, zoom, or fitWidth changes
  useEffect(() => {
    if (!pdfDoc || !open) return;
    let cancelled = false;

    const renderPages = async () => {
      const containerWidth = containerRef.current?.clientWidth
        ? Math.max(280, containerRef.current.clientWidth - 32)
        : 760;

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        if (cancelled) return;
        const page = await pdfDoc.getPage(i);
        const unscaled = page.getViewport({ scale: 1 });
        const targetScale = fitWidth
          ? Math.min(1.6, containerWidth / unscaled.width)
          : zoom;
        const dpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;
        const viewport = page.getViewport({ scale: targetScale * dpr });

        const wrapper = pageRefs.current[i - 1];
        const canvas = wrapper?.querySelector("canvas");
        if (!canvas || cancelled) continue;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${viewport.width / dpr}px`;
        canvas.style.height = `${viewport.height / dpr}px`;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          await page.render({ canvasContext: ctx, viewport }).promise;
        }
      }
    };

    renderPages();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, open, zoom, fitWidth]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const scrollToPage = (p: number) => {
    const clamped = Math.max(1, Math.min(numPages, p));
    setCurrentPage(clamped);
    pageRefs.current[clamped - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleScroll = () => {
    const container = containerRef.current;
    if (!container || numPages <= 1) return;
    const mid = container.scrollTop + container.clientHeight * 0.35;
    for (let i = 0; i < pageRefs.current.length; i++) {
      const el = pageRefs.current[i];
      if (!el) continue;
      const top = el.offsetTop - container.offsetTop;
      if (mid >= top && mid < top + el.offsetHeight) {
        setCurrentPage(i + 1);
        break;
      }
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[100] h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden bg-[#ebe4ef]"
    >
      {/* Sticky Top Toolbar */}
      <div className="sticky top-0 z-10 bg-[#3d2547] text-white px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 shadow-md shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <h2 className="text-sm sm:text-base font-semibold truncate">{title}</h2>
        </div>

        {/* Page Navigation & Zoom Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {numPages > 0 && (
            <div className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs">
              <button
                type="button"
                onClick={() => scrollToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="p-1 rounded-full hover:bg-white/15 disabled:opacity-40 cursor-pointer"
              >
                <CaretLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 tabular-nums">
                Page {currentPage} of {numPages}
              </span>
              <button
                type="button"
                onClick={() => scrollToPage(currentPage + 1)}
                disabled={currentPage >= numPages}
                aria-label="Next page"
                className="p-1 rounded-full hover:bg-white/15 disabled:opacity-40 cursor-pointer"
              >
                <CaretRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setFitWidth(false);
                setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))));
              }}
              aria-label="Zoom out"
              className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
            >
              <MagnifyingGlassMinus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFitWidth(false);
                setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
              }}
              aria-label="Zoom in"
              className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
            >
              <MagnifyingGlassPlus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFitWidth(true)}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                fitWidth ? "bg-white text-[#3d2547]" : "hover:bg-white/15"
              }`}
            >
              <ArrowsOutLineHorizontal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Fit Width</span>
            </button>
          </div>

          {pdfUrl && (
            <button
              type="button"
              onClick={() => downloadPdfBlob(pdfUrl, filename)}
              className="inline-flex items-center gap-1.5 rounded-full bg-pink-500 hover:bg-pink-600 text-white px-4 py-1.5 text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <DownloadSimple weight="bold" className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Preview Area */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-auto overscroll-contain p-4 sm:p-6 flex flex-col gap-5"
      >
        {loading && (
          <div className="my-auto mx-auto text-sm font-medium text-[#3d2547]">
            Rendering PDF preview…
          </div>
        )}
        {error && (
          <div className="my-auto mx-auto rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {!loading &&
          !error &&
          Array.from({ length: numPages }, (_, i) => (
            <div
              key={i}
              ref={(el) => {
                pageRefs.current[i] = el;
              }}
              className="mx-auto shrink-0 bg-white shadow-lg rounded-sm overflow-hidden border border-plum-900/10"
            >
              <canvas className="block" />
            </div>
          ))}
      </div>
    </div>
  );
}
