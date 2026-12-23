import { useEffect, useRef, useState } from "react";
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { ProcessedImage } from "../../types/image";
import type { OutputSettings } from "../../hooks/useSobelVisualizer";
import { LoadingOverlay } from "../panels/LoadingOverlay";
import { Panel } from "../panels/Panel";
import { PipelineCard } from "../PipelineCard";
import { RangeSlider } from "../RangeSlider";
import type { DisplayCrop } from "../../utils/canvas";

type OutputsPanelProps = {
  analysis: ImageAnalysis | null;
  processed: ProcessedImage | null;
  settings: OutputSettings;
  setSettings: (settings: OutputSettings) => void;
  isLoadingOutputs: boolean;
  onApply: (settings: OutputSettings) => Promise<void>;
  stage?: "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
  originalUrl: string;
  displayCrop: DisplayCrop;
};

export function OutputsPanel({
  analysis,
  processed,
  settings,
  setSettings,
  isLoadingOutputs,
  onApply,
  stage,
  originalUrl,
  displayCrop,
}: OutputsPanelProps) {
  const [expanded, setExpanded] =
    useState<{ title: string; imageUrl: string } | null>(null);
  const [comparisonSplit, setComparisonSplit] =
    useState(50);
  const [isDraggingComparison, setIsDraggingComparison] =
    useState(false);
  const comparisonRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!expanded) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpanded(null);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () =>
      window.removeEventListener("keydown", closeOnEscape);
  }, [expanded]);

  return (
    <>
    <div className="grid h-280 min-h-0 min-w-0 grid-rows-[minmax(0,3fr)_minmax(0,1fr)] gap-0.5 sm:h-200 xl:h-full">
      <Panel
        title="Outputs"
        highlighted={
          stage === "threshold"
        }
      >
        <LoadingOverlay active={isLoadingOutputs}>
          {processed && (
            <div className="grid h-full min-h-0 grid-cols-1 grid-rows-4 gap-2 sm:grid-cols-2 sm:grid-rows-2 sm:gap-4">
              <PipelineCard
                title="Sobel X"
                imageUrl={processed.sobelXUrl}
                displayCrop={displayCrop}
                highlighted={stage === "kernels" || stage === "convolution"}
                onExpand={(title, imageUrl) => {
                  setComparisonSplit(50);
                  setExpanded({ title, imageUrl });
                }}
              />

              <PipelineCard
                title="Sobel Y"
                imageUrl={processed.sobelYUrl}
                displayCrop={displayCrop}
                highlighted={stage === "kernels" || stage === "convolution"}
                onExpand={(title, imageUrl) => {
                  setComparisonSplit(50);
                  setExpanded({ title, imageUrl });
                }}
              />

              <PipelineCard
                title="Gradient Direction"
                imageUrl={processed.directionUrl}
                displayCrop={displayCrop}
                highlighted={stage === "magnitude"}
                onExpand={(title, imageUrl) => {
                  setComparisonSplit(50);
                  setExpanded({ title, imageUrl });
                }}
              />

              <PipelineCard
                title="Magnitude"
                imageUrl={processed.sobelUrl}
                displayCrop={displayCrop}
                highlighted={stage === "magnitude" || stage === "threshold"}
                onExpand={(title, imageUrl) => {
                  setComparisonSplit(50);
                  setExpanded({ title, imageUrl });
                }}
              />
            </div>
          )}
        </LoadingOverlay>
      </Panel>

      <Panel title="Magnitude Controls" compact>
        {analysis && (
          <div className="space-y-1">
            <RangeSlider
              min={0}
              max={Math.ceil(analysis.maxMagnitude)}
              lowerValue={settings.lowerThreshold}
              upperValue={settings.upperThreshold}
              onLowerChange={(lowerThreshold) =>
                setSettings({
                  ...settings,
                  lowerThreshold,
                })
              }
              onUpperChange={(upperThreshold) =>
                setSettings({
                  ...settings,
                  upperThreshold,
                })
              }
            />

            <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-2">
              <label className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-800 p-1">
                <input
                  type="checkbox"
                  checked={settings.discardAboveUpper}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      discardAboveUpper:
                        event.target.checked,
                    })
                  }
                  className="h-4 w-4 shrink-0 accent-blue-500"
                />

                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    Discard very strong values
                  </span>

                  <span className="block text-xs text-slate-400">
                    Set pixels above the upper threshold to black.
                  </span>
                </span>
              </label>

              <button
                type="button"
                onClick={() =>
                  void onApply(settings)
                }
                className="tactile-button rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </Panel>
    </div>
    {expanded && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={expanded.title}
        className="fixed inset-0 z-80 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm"
        onClick={() =>
          setExpanded(null)
        }
      >
        <section
          className="flex h-[min(92vh,900px)] w-[min(96vw,1400px)] flex-col rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-2xl"
          onClick={(event) =>
            event.stopPropagation()
          }
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{expanded.title}</h2>
            <button
              type="button"
              onClick={() => setExpanded(null)}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800"
              aria-label="Close enlarged output"
              autoFocus
            >
              Close
            </button>
          </div>
          <div
            ref={comparisonRef}
            className="relative min-h-0 flex-1 touch-none overflow-hidden rounded-lg bg-slate-950"
            onPointerMove={(event) => {
              if (!isDraggingComparison) {
                return;
              }

              const rect =
                event.currentTarget.getBoundingClientRect();
              const next =
                ((event.clientX - rect.left) / rect.width) * 100;

              setComparisonSplit(
                Math.max(0, Math.min(100, next))
              );
            }}
          >
            {originalUrl && (
              <img
                src={originalUrl}
                alt="Original image"
                className="absolute inset-0 h-full w-full object-contain"
              />
            )}

            <img
              src={expanded.imageUrl}
              alt={expanded.title}
              className="absolute inset-0 h-full w-full object-contain"
              style={{
                clipPath:
                  `inset(0 0 0 ${comparisonSplit}% )`,
              }}
            />

            <span className="absolute left-3 top-3 rounded-md border border-slate-700 bg-slate-950/90 px-2 py-1 text-xs font-semibold text-slate-200">
              Original
            </span>

            <span className="absolute right-3 top-3 rounded-md border border-blue-500/40 bg-slate-950/90 px-2 py-1 text-xs font-semibold text-blue-300">
              {expanded.title}
            </span>

            <button
              type="button"
              role="slider"
              aria-label="Compare original and output images"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(comparisonSplit)}
              onPointerDown={(event) => {
                setIsDraggingComparison(true);
                event.currentTarget.setPointerCapture(
                  event.pointerId
                );
              }}
              onPointerUp={() =>
                setIsDraggingComparison(false)
              }
              onPointerCancel={() =>
                setIsDraggingComparison(false)
              }
              onKeyDown={(event) => {
                if (
                  event.key !== "ArrowLeft" &&
                  event.key !== "ArrowRight"
                ) {
                  return;
                }

                event.preventDefault();
                setComparisonSplit((value) =>
                  Math.max(
                    0,
                    Math.min(
                      100,
                      value +
                        (event.key === "ArrowRight" ? 2 : -2)
                    )
                  )
                );
              }}
              className="absolute inset-y-0 w-10 -translate-x-1/2 cursor-ew-resize"
              style={{
                left: `${comparisonSplit}%`,
              }}
            >
              <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(15,23,42,0.9)]" />
              <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-sm font-bold text-white shadow-xl">
                ↔
              </span>
            </button>
          </div>
        </section>
      </div>
    )}
    </>
  );
}