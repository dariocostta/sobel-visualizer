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
  isLoading: boolean;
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
  isLoading,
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

  const currentPixel = analysis?.pixels[selectedPixel.y]?.[selectedPixel.x];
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
            </div>
          }
        >
          <div className="grid h-auto min-h-0 grid-cols-1 grid-rows-[minmax(420px,auto)_minmax(240px,auto)] gap-2 sm:grid-rows-[minmax(520px,auto)_minmax(280px,auto)] xl:h-full xl:grid-rows-[minmax(0,5fr)_minmax(0,4fr)] min-[1281px]:grid-rows-[minmax(0,4fr)_minmax(0,5fr)]">
            <div className="min-h-[420px] sm:min-h-[520px] xl:min-h-0">
              {analysis && (
                <LoadingOverlay active={isLoading}>
                  <ImageSelector
                    analysis={analysis}
                    imageUrl={originalUrl}
                    imageWidth={analysis.width}
                    imageHeight={analysis.height}
                    selectedX={selectedPixel.x}
                    selectedY={selectedPixel.y}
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

            <div
              data-guided-target="grayscale"
              className="mt-2 border-t border-slate-800 pt-2"
            >
              <h3 className="mb-1 text-sm font-bold text-slate-200">
                Selected pixel
              </h3>
              {currentPixel && (
                <div className="h-11/12 min-h-0 overflow-hidden">
                  <PixelInspector
                    x={selectedPixel.x}
                    y={selectedPixel.y}
                    r={currentPixel.r}
                    g={currentPixel.g}
                    b={currentPixel.b}
                    gray={currentPixel.gray}
                    highlighted={highlightGrayscale}
                  />
                </div>
              )}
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

