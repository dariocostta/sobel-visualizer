import { useRef, useState } from "react";
import type { ImageAnalysis } from "../types/imageAnalysis";

type ImageSelectorProps = {
  imageUrl: string;
  analysis: ImageAnalysis;
  imageWidth: number;
  imageHeight: number;

  selectedX: number;
  selectedY: number;

  onSelect: (
  x: number,
  y: number
) => void;
};

export function ImageSelector({
  imageUrl,
  analysis,
  imageWidth,
  imageHeight,
  selectedX,
  selectedY,
  onSelect
}: ImageSelectorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showZoom, setShowZoom] = useState(false);

  const hideTimeoutRef = useRef<number | null>(null);

  const left =
    (selectedX / imageWidth) * 100;

  const top =
    (selectedY / imageHeight) * 100;

  const popupOnLeft = left > 75;

  function startDragging() {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    setShowZoom(true);
    setIsDragging(true);
  }

  function stopDragging() {
    setIsDragging(false);

    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = window.setTimeout(() => {
      setShowZoom(false);
      hideTimeoutRef.current = null;
    }, 1500);
  }

  function updateSelection(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const rect = event.currentTarget.getBoundingClientRect();

    const relativeX = event.clientX - rect.left;

    const relativeY = event.clientY - rect.top;

    const x = Math.floor(
      (relativeX / rect.width) *
      imageWidth
    );

    const y = Math.floor(
      (relativeY / rect.height) *
      imageHeight
    );

    onSelect(
      Math.max(
        0,
        Math.min(imageWidth - 1, x)
      ),
      Math.max(
        0,
        Math.min(imageHeight - 1, y)
      )
    );
  }

  return (
    <div
        className="relative cursor-crosshair overflow-visible touch-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          startDragging();
          updateSelection(event);
        }}
        onPointerMove={(event) => {
          if (!isDragging) {
            return;
          }

          updateSelection(event);
        }}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
    >

      <img
        src={imageUrl}
        alt="Original"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        className="w-full rounded-lg select-none"
      />

      <div
        className="
          absolute
          pointer-events-none
          -translate-x-1/2
          -translate-y-1/2
        "
        style={{
          left: `${left}%`,
          top: `${top}%`,
        }}
      >
        <div className="relative w-10 h-10">

          <div className="absolute left-1/2 top-0 h-3 w-0.5 -translate-x-1/2 bg-white" />
          <div className="absolute left-1/2 bottom-0 h-3 w-0.5 -translate-x-1/2 bg-white" />

          <div className="absolute top-1/2 left-0 w-3 h-0.5 -translate-y-1/2 bg-white" />
          <div className="absolute top-1/2 right-0 w-3 h-0.5 -translate-y-1/2 bg-white" />

          <div
            className="
            absolute
            inset-2
            border-2
            border-yellow-400
            shadow-[0_0_10px_rgba(250,204,21,0.8)]
            "
          />
        </div>
      </div>
      <div
        className={`
              absolute
              pointer-events-none
              z-50
              rounded-lg
              border
              border-slate-600
              bg-slate-900/95
              p-2
              shadow-xl
              w-max
              min-w-max
              whitespace-nowrap
              transition-[opacity,transform]
              duration-300
              ease-in-out
              ${ showZoom ? "opacity-100 scale-100" : "opacity-0 scale-85" }
          `}
        style={{
          left: popupOnLeft
            ? `${left - 24}%`
            : `${left + 4}%`,
          top: `${top + 4}%`,
        }}
      >
        <div className="mb-2 flex items-center justify-center gap-2 rounded text-xs font-bold">
          <span className="text-blue-400">
           {selectedX}
          </span>

          <span className="text-slate-600">
            |
          </span>

          <span className="text-purple-400">
            {selectedY}
          </span>
        </div>

        <div className="grid grid-cols-5">
          {[-2,-1,0,1,2].map(dy =>
            [-2,-1,0,1,2].map(dx => {
              const pixel =
                analysis.pixels[selectedY + dy]?.[selectedX + dx];

              if (!pixel) {
                return (
                  <div
                    className="w-5 h-5 bg-black"
                    key={`${dx}-${dy}`}
                  />
                );
              }

              return (
                <div
                  key={`${dx}-${dy}`}
                  className={` w-5 h-5 ${dx === 0 && dy === 0 ? "border border-yellow-400" : ""} `}
                  style={{ backgroundColor: `rgb( ${pixel.r}, ${pixel.g}, ${pixel.b})`,
                  }}
                />
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
