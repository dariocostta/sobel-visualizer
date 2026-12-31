/**
 * @file src/components/ImageSelector.tsx
 * Displays the source image, crop controls, and interactive pixel selector.
 *
 * @prop imageUrl/analysis/selected coordinates Source image and selected analysis data.
 * @prop cropAvailable/cropAxis/cropPosition/displayCrop Crop behavior and visual position.
 * @prop onCropPositionChange Updates the crop position.
 * @prop onSelect Updates the selected pixel coordinates.
 */
import { useEffect, useRef, useState } from "react";
import type { ImageAnalysis } from "../types/imageAnalysis";
import type { CropAxis } from "../hooks/useSobelVisualizer";
import type { DisplayCrop } from "../utils/canvas";
import { getDisplayObjectPosition } from "../utils/canvas";

type ImageSelectorProps = {
  imageUrl: string;
  analysis: ImageAnalysis;
  imageWidth: number;
  imageHeight: number;
  selectedX: number;
  selectedY: number;
  pixelSelectionEnabled: boolean;
  cropAvailable: boolean;
  cropAxis: CropAxis | null;
  cropPosition: number;
  displayCrop: DisplayCrop;
  onCropPositionChange: (position: number) => void;
  onSelect: (x: number, y: number) => void;
  onEnablePixelSelection: () => void;
};

export function ImageSelector({
  imageUrl,
  analysis,
  imageWidth,
  imageHeight,
  selectedX,
  selectedY,
  pixelSelectionEnabled,
  cropAvailable,
  cropAxis,
  cropPosition,
  displayCrop,
  onCropPositionChange,
  onSelect,
  onEnablePixelSelection,
}: ImageSelectorProps) {
  const [isDragging, setIsDragging] = useState(false);

  const [showZoom, setShowZoom] = useState(false);

  const hideTimeoutRef = useRef<number | null>(null);

  const selectionAreaRef = useRef<HTMLDivElement | null>(null);

  const selectorContainerRef = useRef<HTMLDivElement | null>(null);

  const [selectorSize, setSelectorSize] = useState({ width: 0, height: 0 });
  const coverPosition = getDisplayObjectPosition(displayCrop);

  useEffect(
    () => () => {
      if (hideTimeoutRef.current) {
        window.clearTimeout(hideTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    const container = selectorContainerRef.current;

    if (!container) {
      return;
    }

    function updateSelectorSize() {
      if (!container) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const scale = Math.min(rect.width / 1.5, rect.height);

      if (scale > 0) {
        setSelectorSize({
          width: scale * 1.5,
          height: scale,
        });
      }
    }

    updateSelectorSize();

    const resizeObserver = new ResizeObserver(updateSelectorSize);

    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, []);

  function startDragging() {
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    setShowZoom(true);
    setIsDragging(true);
  }

  function stopDragging() {
    setIsDragging(false);

    scheduleZoomHide();
  }

  function scheduleZoomHide() {
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
    }

    hideTimeoutRef.current = window.setTimeout(() => {
      setShowZoom(false);
      hideTimeoutRef.current = null;
    }, 1500);
  }

  function updateSelection(
    event: Pick<
      React.MouseEvent<HTMLDivElement>,
      "currentTarget" | "clientX" | "clientY"
    >,
  ) {
    const areaRect = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(
      areaRect.width / imageWidth,
      areaRect.height / imageHeight,
    );
    const renderedWidth = imageWidth * scale;
    const renderedHeight = imageHeight * scale;
    const positionX = coverPosition.x;
    const positionY = coverPosition.y;
    const offsetX = (areaRect.width - renderedWidth) * positionX;
    const offsetY = (areaRect.height - renderedHeight) * positionY;

    const sourceX = (event.clientX - areaRect.left - offsetX) / renderedWidth;
    const sourceY = (event.clientY - areaRect.top - offsetY) / renderedHeight;

    const cropLeft = displayCrop.left;
    const cropTop = displayCrop.top;
    const cropRight = displayCrop.left + displayCrop.width;
    const cropBottom = displayCrop.top + displayCrop.height;
    const clampedSourceX = Math.max(cropLeft, Math.min(cropRight, sourceX));
    const clampedSourceY = Math.max(cropTop, Math.min(cropBottom, sourceY));

    const x = Math.floor(clampedSourceX * imageWidth);

    const y = Math.floor(clampedSourceY * imageHeight);

    onSelect(
      Math.max(0, Math.min(imageWidth - 1, x)),
      Math.max(0, Math.min(imageHeight - 1, y)),
    );
  }

  const markerScale =
    selectorSize.width > 0
      ? Math.max(
          selectorSize.width / imageWidth,
          selectorSize.height / imageHeight,
        )
      : 0;
  const markerRenderedWidth = imageWidth * markerScale;
  const markerRenderedHeight = imageHeight * markerScale;
  const markerPositionX = coverPosition.x;
  const markerPositionY = coverPosition.y;
  const markerOffsetX =
    (selectorSize.width - markerRenderedWidth) * markerPositionX;
  const markerOffsetY =
    (selectorSize.height - markerRenderedHeight) * markerPositionY;
  const markerLeft =
    markerScale > 0
      ? Math.max(
          0,
          Math.min(
            100,
            ((markerOffsetX + (selectedX / imageWidth) * markerRenderedWidth) /
              selectorSize.width) *
              100,
          ),
        )
      : 50;
  const markerTop =
    markerScale > 0
      ? Math.max(
          0,
          Math.min(
            100,
            ((markerOffsetY +
              (selectedY / imageHeight) * markerRenderedHeight) /
              selectorSize.height) *
              100,
          ),
        )
      : 50;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={selectorContainerRef}
        className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center"
      >
        <div
          ref={selectionAreaRef}
          role={pixelSelectionEnabled ? "application" : undefined}
          tabIndex={pixelSelectionEnabled ? 0 : undefined}
          aria-label={
            pixelSelectionEnabled
              ? `Original image pixel selector. Selected pixel ${selectedX}, ${selectedY}. Use arrow keys to move.`
              : undefined
          }
          className={`relative shrink-0 overflow-visible ${
            pixelSelectionEnabled
              ? "cursor-crosshair touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              : "cursor-pointer"
          }`}
          style={
            selectorSize.width > 0
              ? {
                  width: `${selectorSize.width}px`,
                  height: `${selectorSize.height}px`,
                }
              : {
                  width: "100%",
                  aspectRatio: "3 / 2",
                }
          }
          onKeyDown={
            pixelSelectionEnabled
              ? (event) => {
                  let x = selectedX;
                  let y = selectedY;

                  if (event.key === "ArrowLeft") x -= 1;
                  else if (event.key === "ArrowRight") x += 1;
                  else if (event.key === "ArrowUp") y -= 1;
                  else if (event.key === "ArrowDown") y += 1;
                  else return;

                  const cropLeft = Math.floor(displayCrop.left * imageWidth);
                  const cropRight = Math.max(
                    cropLeft,
                    Math.ceil(
                      (displayCrop.left + displayCrop.width) * imageWidth,
                    ) - 1,
                  );
                  const cropTop = Math.floor(displayCrop.top * imageHeight);
                  const cropBottom = Math.max(
                    cropTop,
                    Math.ceil(
                      (displayCrop.top + displayCrop.height) * imageHeight,
                    ) - 1,
                  );

                  event.preventDefault();
                  setShowZoom(true);
                  scheduleZoomHide();
                  onSelect(
                    Math.max(cropLeft, Math.min(cropRight, x)),
                    Math.max(cropTop, Math.min(cropBottom, y)),
                  );
                }
              : undefined
          }
          onClick={
            pixelSelectionEnabled
              ? undefined
              : (event) => {
                  if (event.button === 0) {
                    onEnablePixelSelection();
                    updateSelection(event);
                  }
                }
          }
          onPointerDown={
            pixelSelectionEnabled
              ? (event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);

                  startDragging();
                  updateSelection(event);
                }
              : undefined
          }
          onPointerMove={
            pixelSelectionEnabled
              ? (event) => {
                  if (isDragging) {
                    updateSelection(event);
                  }
                }
              : undefined
          }
          onPointerUp={pixelSelectionEnabled ? stopDragging : undefined}
          onPointerCancel={pixelSelectionEnabled ? stopDragging : undefined}
        >
          <img
            src={imageUrl}
            alt="Original image"
            draggable={false}
            onDragStart={(event) => event.preventDefault()}
            className="block h-full w-full rounded-lg object-contain select-none"
            style={{
              objectFit: "cover",
              objectPosition: `${coverPosition.x * 100}% ${coverPosition.y * 100}%`,
            }}
          />

          {pixelSelectionEnabled && (
            <>
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${markerLeft}%`,
                  top: `${markerTop}%`,
                }}
              >
                <div className="relative h-10 w-10">
                  <div className="absolute left-1/2 top-0 h-3 w-0.5 -translate-x-1/2 bg-white" />
                  <div className="absolute bottom-0 left-1/2 h-3 w-0.5 -translate-x-1/2 bg-white" />
                  <div className="absolute left-0 top-1/2 h-0.5 w-3 -translate-y-1/2 bg-white" />
                  <div className="absolute right-0 top-1/2 h-0.5 w-3 -translate-y-1/2 bg-white" />

                  <div className="absolute inset-2 border-2 border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]" />
                </div>
              </div>

              <div
                className={`pointer-events-none absolute z-50 rounded-lg border border-slate-600 bg-slate-900/95 p-2 shadow-xl transition-[opacity,transform] duration-300 ${
                  showZoom ? "scale-100 opacity-100" : "scale-85 opacity-0"
                }`}
                style={{
                  left:
                    markerLeft > 75
                      ? `${markerLeft - 24}%`
                      : `${markerLeft + 4}%`,
                  top: `${markerTop + 4}%`,
                }}
              >
                <div className="mb-2 flex items-center justify-center gap-2 text-xs font-bold">
                  <span className="text-blue-400">{selectedX}</span>

                  <span className="text-slate-600">|</span>

                  <span className="text-purple-400">{selectedY}</span>
                </div>

                <div className="grid grid-cols-5">
                  {[-2, -1, 0, 1, 2].map((dy) =>
                    [-2, -1, 0, 1, 2].map((dx) => {
                      const pixelX = selectedX + dx;
                      const pixelY = selectedY + dy;
                      const isInBounds =
                        pixelX >= 0 &&
                        pixelX < analysis.width &&
                        pixelY >= 0 &&
                        pixelY < analysis.height;

                      if (!isInBounds) {
                        return (
                          <div
                            key={`${dx}-${dy}`}
                            className="h-5 w-5 bg-black"
                          />
                        );
                      }

                      const pixelIndex = pixelY * analysis.width + pixelX;

                      return (
                        <div
                          key={`${dx}-${dy}`}
                          className={`h-5 w-5 ${
                            dx === 0 && dy === 0
                              ? "border border-yellow-400"
                              : ""
                          }`}
                          style={{
                            backgroundColor: `rgb(${analysis.pixels.r[pixelIndex]}, ${analysis.pixels.g[pixelIndex]}, ${analysis.pixels.b[pixelIndex]})`,
                          }}
                        />
                      );
                    }),
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {cropAvailable && (
        <div className="mt-1 shrink-0 rounded-lg bg-slate-900 px-2 py-1">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
            <span>{cropAxis === "x" ? "Left" : "Top"}</span>

            <span className="font-semibold text-slate-300">
              {cropAxis === "x"
                ? "Choose horizontal area"
                : "Choose vertical area"}
            </span>

            <span>{cropAxis === "x" ? "Right" : "Bottom"}</span>
          </div>

          <input
            aria-label={
              cropAxis === "x"
                ? "Choose horizontal crop position"
                : "Choose vertical crop position"
            }
            type="range"
            min="0"
            max="100"
            value={Math.round(cropPosition * 100)}
            onChange={(event) =>
              onCropPositionChange(Number(event.target.value) / 100)
            }
            onPointerUp={() => onCropPositionChange(cropPosition)}
            onPointerCancel={() => onCropPositionChange(cropPosition)}
            onKeyUp={(event) => {
              if (
                event.key === "ArrowLeft" ||
                event.key === "ArrowRight" ||
                event.key === "Home" ||
                event.key === "End" ||
                event.key === "PageUp" ||
                event.key === "PageDown"
              ) {
                onCropPositionChange(cropPosition);
              }
            }}
            className="w-full accent-blue-500"
          />
        </div>
      )}
    </div>
  );
}
