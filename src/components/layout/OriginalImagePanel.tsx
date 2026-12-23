import type { ChangeEvent } from "react";
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { CropAxis } from "../../hooks/useSobelVisualizer";
import type { DisplayCrop } from "../../utils/canvas";
import { getDisplayObjectPosition } from "../../utils/canvas";
import { ImageSelector } from "../ImageSelector";
import { PixelInspector } from "../PixelInspector";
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
  showGrayscaleComparison?: boolean;
  guidedActive?: boolean;
  onStartGuidedLearning?: () => void;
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
  showGrayscaleComparison = false,
  guidedActive = false,
  onStartGuidedLearning,
}: OriginalImagePanelProps) {
  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      void onUpload(file);
    }
  }

  const currentPixel =
    analysis?.pixels[selectedPixel.y]?.[selectedPixel.x];
  const coverPosition =
    getDisplayObjectPosition(displayCrop);

  return (
    <div className="grid min-h-0 min-w-0 grid-cols-1 gap-0.5 overflow-hidden xl:h-full xl:grid-cols-3 xl:grid-rows-[minmax(0,1fr)_auto] xl:overflow-visible">
      <div className="col-span-1 min-h-0 flex xl:col-span-3 xl:row-span-2">
        <Panel
          title="Original Image"
          allowOverflow
          highlighted={highlighted}
          action={
            <>
              {!guidedActive && onStartGuidedLearning && (
                <button
                  type="button"
                  onClick={onStartGuidedLearning}
                  className="tactile-button mr-1 rounded-lg border border-blue-500/50 bg-blue-950 px-3 py-2 text-xs font-semibold text-blue-200 sm:text-sm"
                >
                  Start guided learning
                </button>
              )}

              <label
                htmlFor="image-upload"
                className="tactile-button cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold"
              >
                Upload
              </label>

              <input
                id="image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUpload}
                className="hidden"
              />
            </>
          }
        >
          <div className="grid h-auto min-h-0 grid-cols-1 grid-rows-[minmax(420px,auto)_minmax(240px,auto)] gap-2 sm:grid-rows-[minmax(520px,auto)_minmax(280px,auto)] xl:h-full xl:grid-rows-[minmax(0,5fr)_minmax(0,4fr)]">
            <div className="min-h-[420px] sm:min-h-[520px] xl:min-h-0">
              {analysis && (
                <LoadingOverlay active={isLoading}>
                  {showGrayscaleComparison && grayscaleUrl ? (
                    <div className="grid h-full min-h-0 grid-cols-2 gap-2">
                  <div className="flex min-h-0 min-w-0 flex-col rounded-lg border border-slate-800 bg-slate-950 p-1.5">
                    <span className="mb-1 shrink-0 text-xs font-semibold text-slate-300">Original</span>
                    <img
                      src={originalUrl}
                      alt="Original image"
                      className="min-h-0 w-full flex-1 rounded-md object-contain"
                      style={{
                        objectFit: "cover",
                        objectPosition:
                          `${coverPosition.x * 100}% ${coverPosition.y * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex min-h-0 min-w-0 flex-col rounded-lg border border-cyan-500/40 bg-slate-950 p-1.5">
                    <span className="mb-1 shrink-0 text-xs font-semibold text-cyan-300">Grayscale</span>
                    <img
                      src={grayscaleUrl}
                      alt="Grayscale image"
                      className="min-h-0 w-full flex-1 rounded-md object-contain"
                      style={{
                        objectFit: "cover",
                        objectPosition:
                          `${coverPosition.x * 100}% ${coverPosition.y * 100}%`,
                      }}
                    />
                  </div>
                    </div>
                  ) : (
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
                  )}
                </LoadingOverlay>
              )}
            </div>

            <div className="mt-2 border-t border-slate-800 pt-2">
              <h3 className="mb-1 text-sm font-bold text-slate-200">
                Pixel Information
              </h3>
              {currentPixel && (
                <div className="h-full min-h-0 overflow-visible">
                  <PixelInspector
                    x={selectedPixel.x}
                    y={selectedPixel.y}
                    r={currentPixel.r}
                    g={currentPixel.g}
                    b={currentPixel.b}
                    gray={currentPixel.gray}
                    highlighted={showGrayscaleComparison}
                  />
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}