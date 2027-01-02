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
  onEnablePixelSelection: () => void;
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
  onEnablePixelSelection,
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
                  className="inline-block tactile-button cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold"
                >
                  Change image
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
                    onEnablePixelSelection={onEnablePixelSelection}
                  />
                </LoadingOverlay>
              )}
            </div>

            <div className="mt-2 flex min-h-0 flex-col border-t border-slate-800 pt-2 xl:mt-0 xl:border-t-0 xl:pt-0">
              {pixelSelectionEnabled ? (
                <section className="central-panel-fade flex min-h-0 flex-1 flex-col">
                  {analysis && currentPixelIndex >= 0 && (
                    <div className="min-h-0 flex-1 overflow-hidden">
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
                </section>
              ) : (
                <section
                  aria-labelledby="about-title"
                  className="central-panel-fade flex min-h-0 flex-1 flex-col justify-center"
                >
                  <div className="text-center">
                    <h3
                      id="about-title"
                      className="mb-2 text-sm font-bold text-slate-200"
                    >
                      How do computers find edges?
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
                      An edge is a sharp change in brightness. See how the Sobel
                      filter measures it, one pixel at a time.
                    </p>
                    <ol className="mt-3 list-inside list-decimal space-y-1 text-left text-xs leading-relaxed text-slate-400 sm:text-sm">
                      <li>Click a pixel in the image.</li>
                      <li>Follow its math in Sobel Explained.</li>
                      <li>Change the thresholds and watch the edges change.</li>
                    </ol>
                    <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
                      Images are processed locally in your browser. No images or
                      data are sent to any server.
                    </p>
                  </div>
                </section>
              )}
              <footer className="mt-auto flex shrink-0 flex-nowrap items-center justify-between gap-2 border-t border-slate-800 pt-2 text-[11px] sm:text-xs">
                <a
                  href="https://github.com/dariocostta/sobel-visualizer"
                  target="_blank"
                  rel="noreferrer"
                  className="whitespace-nowrap font-semibold text-blue-300 underline decoration-blue-300/40 underline-offset-4 hover:text-blue-200"
                >
                  View on GitHub
                </a>
                <span className="whitespace-nowrap text-slate-400">
                  Made by{" "}
                  <span className="font-semibold text-slate-200">
                    DarioCostta
                  </span>
                </span>
              </footer>
            </div>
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
