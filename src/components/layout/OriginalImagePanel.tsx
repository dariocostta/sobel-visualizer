/**
 * @file src/components/layout/OriginalImagePanel.tsx
 * Combines the source image selector, upload controls, and grayscale comparison.
 *
 * @prop analysis Selected image analysis data.
 * @prop originalUrl/grayscaleUrl Source and grayscale object URLs.
 * @prop selectedPixel Current selected pixel.
 * @prop isLoading/crop state Loading, crop availability, and visual crop values.
 * @prop error Upload or processing error shown below the upload button.
 * @prop callbacks onSelect, onCropPositionChange, and onUpload handle interactions.
 * @prop comparison/highlight flags Control guided-learning and comparison UI.
 */
import type { ChangeEvent } from "react";
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { CropAxis } from "../../hooks/useSobelVisualizer";
import type { DisplayCrop } from "../../utils/canvas";
import { ImageSelector } from "../ImageSelector";
import { PixelInspector } from "../PixelInspector";
import { ImageComparisonDialog } from "../ImageComparisonDialog";
import { LoadingOverlay } from "../panels/LoadingOverlay";
import { Panel } from "../panels/Panel";

type OriginalImagePanelProps = {
  analysis: ImageAnalysis | null;
  originalUrl: string;
  selectedPixel: { x: number; y: number };
  pixelSelectionEnabled: boolean;
  isLoading: boolean;
  error?: string | null;
  cropAvailable: boolean;
  cropAxis: CropAxis | null;
  cropPosition: number;
  displayCrop: DisplayCrop;
  onSelect: (pixel: { x: number; y: number }) => void;
  onCropPositionChange: (position: number) => void;
  onUpload: (file: File) => Promise<void>;
  highlighted?: boolean;
  grayscaleUrl?: string;
  highlightGrayscale?: boolean;
  showGrayscaleComparison?: boolean;
  onCloseGrayscaleComparison: () => void;
  guidedActive?: boolean;
  onToggleGuidedLearning?: () => void;
};

export function OriginalImagePanel({
  analysis,
  originalUrl,
  selectedPixel,
  pixelSelectionEnabled,
  isLoading,
  error,
  cropAvailable,
  cropAxis,
  cropPosition,
  displayCrop,
  onSelect,
  onCropPositionChange,
  onUpload,
  highlighted = false,
  grayscaleUrl,
  highlightGrayscale = false,
  showGrayscaleComparison = false,
  onCloseGrayscaleComparison,
  guidedActive = false,
  onToggleGuidedLearning,
}: OriginalImagePanelProps) {
  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      void onUpload(file);
    }
  }

  const currentPixelIndex =
    analysis &&
    selectedPixel.x >= 0 &&
    selectedPixel.x < analysis.width &&
    selectedPixel.y >= 0 &&
    selectedPixel.y < analysis.height
      ? selectedPixel.y * analysis.width + selectedPixel.x
      : -1;
  return (
    <div className="grid min-h-0 min-w-0 grid-cols-1 gap-0.5 overflow-hidden xl:h-full xl:grid-cols-3 xl:grid-rows-[minmax(0,1fr)_auto] xl:overflow-visible">
      <div className="col-span-1 min-h-0 flex xl:col-span-3 xl:row-span-2">
        <Panel
          title="Original image"
          allowOverflow
          highlighted={highlighted}
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              {onToggleGuidedLearning && (
                <button
                  type="button"
                  aria-expanded={guidedActive}
                  onClick={onToggleGuidedLearning}
                  className="tactile-button rounded-lg border border-blue-500/50 bg-blue-950 px-3 py-2 text-xs font-semibold text-blue-200 sm:text-sm"
                >
                  {guidedActive ? "End guided tour" : "Guided tour"}
                </button>
              )}

              <div className="relative">
                <label
                  htmlFor="image-upload"
                  className="tactile-button cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold"
                >
                  Upload image
                </label>

                <input
                  id="image-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUpload}
                  className="hidden"
                />

                {error && (
                  <div
                    role="alert"
                    className="absolute right-0 top-full z-30 mt-2 w-72 rounded-lg border border-red-500/40 bg-slate-950 p-3 text-left shadow-[0_12px_30px_rgba(2,6,23,0.55)]"
                  >
                    <div className="flex gap-2">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path strokeLinecap="round" d="M12 7v6m0 4h.01" />
                      </svg>
                      <div>
                        <p className="text-sm font-semibold text-red-200">
                          {error}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          Try uploading a different PNG, JPG, or WEBP image.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          }
        >
          <div className="grid h-auto min-h-0 grid-cols-1 grid-rows-[minmax(420px,auto)_minmax(240px,auto)] gap-2 sm:grid-rows-[minmax(520px,auto)_minmax(280px,auto)] xl:h-full xl:grid-rows-[minmax(0,5fr)_minmax(0,4fr)] min-[1281px]:grid-rows-[minmax(0,4fr)_minmax(0,5fr)]">
            <div className="min-h-[420px] sm:min-h-[520px] xl:min-h-0">
              {analysis && (
                <LoadingOverlay active={isLoading}>
                  <ImageSelector
                    key={pixelSelectionEnabled ? "selecting" : "inactive"}
                    analysis={analysis}
                    imageUrl={originalUrl}
                    imageWidth={analysis.width}
                    imageHeight={analysis.height}
                    selectedX={selectedPixel.x}
                    selectedY={selectedPixel.y}
                    pixelSelectionEnabled={pixelSelectionEnabled}
                    cropAvailable={cropAvailable}
                    cropAxis={cropAxis}
                    cropPosition={cropPosition}
                    displayCrop={displayCrop}
                    onCropPositionChange={onCropPositionChange}
                    onSelect={(x, y) => onSelect({ x, y })}
                  />
                </LoadingOverlay>
              )}
            </div>

            {pixelSelectionEnabled ? (
              <div
                data-guided-target="grayscale"
                className="central-panel-fade mt-2 border-t border-slate-800 pt-2"
              >
                <h3 className="mb-1 text-sm font-bold text-slate-200">
                  Selected pixel
                </h3>
                {analysis && currentPixelIndex >= 0 && (
                  <div className="h-11/12 min-h-0 overflow-hidden">
                    <PixelInspector
                      x={selectedPixel.x}
                      y={selectedPixel.y}
                      r={analysis.pixels.r[currentPixelIndex]}
                      g={analysis.pixels.g[currentPixelIndex]}
                      b={analysis.pixels.b[currentPixelIndex]}
                      gray={analysis.pixels.gray[currentPixelIndex]}
                      highlighted={highlightGrayscale}
                    />
                  </div>
                )}
              </div>
            ) : (
              <section
                aria-labelledby="about-title"
                className="central-panel-fade grid content-center mt-2 border-t border-slate-800 pt-2"
              >
                <h3
                  id="about-title"
                  className="mb-2 text-sm font-bold text-slate-200"
                >
                  About
                </h3>
                <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
                  Explore how grayscale conversion and Sobel kernels turn changes in
                  brightness into edges, and see the math behind each step.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <a
                    href="https://github.com/dariocostta/sobel-visualizer"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-blue-300 underline decoration-blue-300/40 underline-offset-4 hover:text-blue-200"
                  >
                    View on GitHub
                  </a>
                  <span className="text-slate-400">
                    Made by{" "}
                    <span className="font-semibold text-slate-200">
                      DarioCostta
                    </span>
                  </span>
                </div>
              </section>
            )}
          </div>
        </Panel>
      </div>
      {showGrayscaleComparison && grayscaleUrl && (
        <ImageComparisonDialog
          title="Grayscale"
          originalUrl={originalUrl}
          resultUrl={grayscaleUrl}
          onClose={onCloseGrayscaleComparison}
        />
      )}
    </div>
  );
}
