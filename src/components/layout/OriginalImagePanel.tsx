import type { ChangeEvent } from "react";
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { CropAxis } from "../../hooks/useSobelVisualizer";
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
  onSelect: (pixel: { x: number; y: number }) => void;
  onCropPositionChange: (position: number) => void;
  onCropPositionCommit: (position: number) => void;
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
  onSelect,
  onCropPositionChange,
  onCropPositionCommit,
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

  return (
    <div className="grid h-230 min-h-0 min-w-0 grid-cols-1 grid-rows-[520px_400px] gap-0.5 overflow-hidden sm:h-205 sm:grid-rows-[420px_400px] xl:h-full xl:grid-cols-3 xl:grid-rows-[minmax(0,1fr)_auto]">
      <div className="col-span-1 min-h-0 flex xl:col-span-3">
        <Panel
          title="Original Image"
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
                    />
                  </div>
                  <div className="flex min-h-0 min-w-0 flex-col rounded-lg border border-cyan-500/40 bg-slate-950 p-1.5">
                    <span className="mb-1 shrink-0 text-xs font-semibold text-cyan-300">Grayscale</span>
                    <img
                      src={grayscaleUrl}
                      alt="Grayscale image"
                      className="min-h-0 w-full flex-1 rounded-md object-contain"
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
                  onCropPositionChange={onCropPositionChange}
                  onCropPositionCommit={onCropPositionCommit}
                  onSelect={(x, y) => onSelect({ x, y })}
                />
              )}
            </LoadingOverlay>
          )}
        </Panel>
      </div>

      <div className="col-span-1 min-h-0 flex overflow-hidden xl:col-span-3">
        <Panel title="Pixel Information" compact={true}>
          {currentPixel && (
            <div className="h-full min-h-0 overflow-y-auto">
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
        </Panel>
      </div>
    </div>
  );
}