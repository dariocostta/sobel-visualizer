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
    <div className="grid h-full min-h-0 min-w-0 grid-cols-3 gap-0.5 overflow-hidden xl:grid-rows-[minmax(0,1fr)_auto]">
      <div className="col-span-3 min-h-0 flex">
        <Panel
          title="Original Image"
          action={
            <>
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
            </LoadingOverlay>
          )}
        </Panel>
      </div>

      <div className="col-span-3 min-h-0 flex overflow-hidden">
        <Panel title="Pixel Information">
          {currentPixel && (
            <PixelInspector
              x={selectedPixel.x}
              y={selectedPixel.y}
              r={currentPixel.r}
              g={currentPixel.g}
              b={currentPixel.b}
              gray={currentPixel.gray}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}