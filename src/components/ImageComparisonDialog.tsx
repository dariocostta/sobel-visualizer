/**
 * @file src/components/ImageComparisonDialog.tsx
 * Compares original and result images with a draggable split overlay.
 *
 * @prop title Dialog and result image label.
 * @prop originalUrl Object URL for the original image.
 * @prop resultUrl Object URL for the processed image.
 * @prop onClose Closes the comparison dialog.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { safeFileName } from "../utils/fileName";

const CLOSE_ANIMATION_DURATION_MS = 150;

type ImageComparisonDialogProps = {
  title: string;
  originalUrl: string;
  resultUrl: string;
  onClose: () => void;
};

export function ImageComparisonDialog({
  title,
  originalUrl,
  resultUrl,
  onClose,
}: ImageComparisonDialogProps) {
  const [comparisonSplit, setComparisonSplit] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const isClosingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }

    isClosingRef.current = true;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(
      onClose,
      CLOSE_ANIMATION_DURATION_MS,
    );
  }, [onClose]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [handleClose]);

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    },
    [],
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`comparison-dialog-backdrop fixed inset-0 z-80 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm ${
        isClosing ? "comparison-dialog-backdrop-exit pointer-events-none" : ""
      }`}
      onClick={handleClose}
    >
      <section
        className={`${
          isClosing ? "comparison-dialog-exit" : "comparison-dialog-enter"
        } flex h-[min(92vh,900px)] w-[min(96vw,1400px)] flex-col rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-2xl`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <div className="flex items-center gap-2">
            <a
              href={resultUrl}
              download={`${safeFileName(title)}.png`}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800"
            >
              Download
            </a>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md border border-red-500/40 bg-red-950/40 px-3 py-1.5 text-sm text-red-200 hover:border-red-400 hover:bg-red-900/60"
              aria-label="Close image comparison"
              autoFocus
            >
              Close
            </button>
          </div>
        </div>
        <div
          className="relative min-h-0 flex-1 touch-none overflow-hidden rounded-lg bg-slate-950"
          onPointerMove={(event) => {
            if (!isDragging) return;

            const rect = event.currentTarget.getBoundingClientRect();
            const next = ((event.clientX - rect.left) / rect.width) * 100;
            setComparisonSplit(Math.max(0, Math.min(100, next)));
          }}
        >
          <img
            src={originalUrl}
            alt="Original image"
            className="absolute inset-0 h-full w-full object-contain"
          />

          <img
            src={resultUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ clipPath: `inset(0 0 0 ${comparisonSplit}%)` }}
          />

          <span className="absolute left-3 top-3 rounded-md border border-slate-700 bg-slate-950/90 px-2 py-1 text-xs font-semibold text-slate-200">
            Original
          </span>

          <span className="absolute right-3 top-3 rounded-md border border-blue-500/40 bg-slate-950/90 px-2 py-1 text-xs font-semibold text-blue-300">
            {title}
          </span>

          <button
            type="button"
            role="slider"
            aria-label={`Compare original and ${title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(comparisonSplit)}
            onPointerDown={(event) => {
              setIsDragging(true);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
                return;
              }

              event.preventDefault();
              setComparisonSplit((value) =>
                Math.max(
                  0,
                  Math.min(100, value + (event.key === "ArrowRight" ? 2 : -2)),
                ),
              );
            }}
            className="absolute inset-y-0 w-10 -translate-x-1/2 cursor-ew-resize"
            style={{ left: `${comparisonSplit}%` }}
          >
            <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(15,23,42,0.9)]" />
            <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-sm font-bold text-white shadow-xl">
              ↔
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
