import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { ImageAnalysis } from "../types/imageAnalysis";
import type { CropAxis } from "../hooks/useSobelVisualizer";

type ImageSelectorProps = {
  imageUrl: string;
  analysis: ImageAnalysis;
  imageWidth: number;
  imageHeight: number;
  selectedX: number;
  selectedY: number;
  cropAvailable: boolean;
  cropAxis: CropAxis | null;
  cropPosition: number;
  onCropPositionChange: (position: number) => void;
  onCropPositionCommit: (position: number) => void;
  onSelect: (x: number, y: number) => void;
};

export function ImageSelector({
  imageUrl,
  analysis,
  imageWidth,
  imageHeight,
  selectedX,
  selectedY,
  cropAvailable,
  cropAxis,
  cropPosition,
  onCropPositionChange,
  onCropPositionCommit,
  onSelect,
}: ImageSelectorProps) {
  const [isDragging, setIsDragging] =
    useState(false);

  const [showZoom, setShowZoom] =
    useState(false);

  const hideTimeoutRef =
    useRef<number | null>(null);

  const selectionAreaRef =
    useRef<HTMLDivElement | null>(null);

  const imageRef =
    useRef<HTMLImageElement | null>(null);

  const [renderedRect, setRenderedRect] =
    useState({
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    });

  useEffect(
    () => () => {
      if (hideTimeoutRef.current) {
        window.clearTimeout(
          hideTimeoutRef.current
        );
      }
    },
    []
  );

  useEffect(() => {
    const selectionArea =
      selectionAreaRef.current;
    const image =
      imageRef.current;

    if (!selectionArea || !image) {
      return;
    }

    function updateRenderedRect() {
      if (!selectionArea || !image) {
        return;
      }

      const areaRect =
        selectionArea.getBoundingClientRect();
      const imageRect =
        image.getBoundingClientRect();

      const imageRatio =
        image.naturalWidth /
        image.naturalHeight;

      if (
        !Number.isFinite(imageRatio) ||
        imageRatio <= 0
      ) {
        return;
      }

      const elementRatio =
        imageRect.width /
        imageRect.height;

      let renderedWidth =
        imageRect.width;
      let renderedHeight =
        imageRect.height;
      let letterboxLeft = 0;
      let letterboxTop = 0;

      if (
        elementRatio >
        imageRatio
      ) {
        renderedWidth =
          imageRect.height *
          imageRatio;
        letterboxLeft =
          (imageRect.width -
            renderedWidth) /
          2;
      } else {
        renderedHeight =
          imageRect.width /
          imageRatio;
        letterboxTop =
          (imageRect.height -
            renderedHeight) /
          2;
      }

      setRenderedRect({
        left:
          imageRect.left -
          areaRect.left +
          letterboxLeft,
        top:
          imageRect.top -
          areaRect.top +
          letterboxTop,
        width: renderedWidth,
        height: renderedHeight,
      });
    }

    updateRenderedRect();

    const resizeObserver =
      new ResizeObserver(
        updateRenderedRect
      );

    resizeObserver.observe(
      selectionArea
    );
    resizeObserver.observe(image);
    image.addEventListener(
      "load",
      updateRenderedRect
    );

    return () => {
      resizeObserver.disconnect();
      image.removeEventListener(
        "load",
        updateRenderedRect
      );
    };
  }, [imageUrl]);

  const left =
    (selectedX / imageWidth) * 100;

  const top =
    (selectedY / imageHeight) * 100;

  const popupOnLeft =
    left > 75;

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

    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
    }

    hideTimeoutRef.current =
      window.setTimeout(() => {
        setShowZoom(false);
        hideTimeoutRef.current = null;
      }, 1500);
  }

  function updateSelection(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const image =
      event.currentTarget.querySelector("img");

    if (!image) {
      return;
    }

    const imageRect =
      image.getBoundingClientRect();
    const areaRect =
      event.currentTarget.getBoundingClientRect();

    const imageRatio =
      image.naturalWidth /
      image.naturalHeight;

    if (
      !Number.isFinite(imageRatio) ||
      imageRatio <= 0
    ) {
      return;
    }

    const elementRatio =
      imageRect.width /
      imageRect.height;

    let renderedWidth =
      imageRect.width;
    let renderedHeight =
      imageRect.height;
    let renderedLeft =
      imageRect.left -
      areaRect.left;
    let renderedTop =
      imageRect.top -
      areaRect.top;

    if (
      elementRatio >
      imageRatio
    ) {
      renderedWidth =
        imageRect.height *
        imageRatio;
      renderedLeft +=
        (imageRect.width -
          renderedWidth) /
        2;
    } else {
      renderedHeight =
        imageRect.width /
        imageRatio;
      renderedTop +=
        (imageRect.height -
          renderedHeight) /
        2;
    }

    const relativeX =
      (event.clientX -
        areaRect.left -
        renderedLeft) /
      renderedWidth;

    const relativeY =
      (event.clientY -
        areaRect.top -
        renderedTop) /
      renderedHeight;

    const x =
      Math.floor(
        relativeX * imageWidth
      );

    const y =
      Math.floor(
        relativeY * imageHeight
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
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={selectionAreaRef}
        role="application"
        tabIndex={0}
        aria-label={`Original image pixel selector. Selected pixel ${selectedX}, ${selectedY}. Use arrow keys to move.`}
        className="relative min-h-0 min-w-0 flex-1 cursor-crosshair overflow-hidden touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        onKeyDown={(event) => {
          let x = selectedX;
          let y = selectedY;

          if (event.key === "ArrowLeft") x -= 1;
          else if (event.key === "ArrowRight") x += 1;
          else if (event.key === "ArrowUp") y -= 1;
          else if (event.key === "ArrowDown") y += 1;
          else return;

          event.preventDefault();
          onSelect(
            Math.max(0, Math.min(imageWidth - 1, x)),
            Math.max(0, Math.min(imageHeight - 1, y))
          );
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(
            event.pointerId
          );

          startDragging();
          updateSelection(event);
        }}
        onPointerMove={(event) => {
          if (isDragging) {
            updateSelection(event);
          }
        }}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Original image"
          draggable={false}
          onDragStart={(event) =>
           event.preventDefault()
          }
          className="block h-full w-full rounded-lg object-contain select-none"
        />

        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left:
              renderedRect.width > 0
                ? `${renderedRect.left + (left / 100) * renderedRect.width}px`
                : `${left}%`,
            top:
              renderedRect.height > 0
                ? `${renderedRect.top + (top / 100) * renderedRect.height}px`
                : `${top}%`,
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
            showZoom
              ? "scale-100 opacity-100"
              : "scale-85 opacity-0"
          }`}
          style={{
            left: popupOnLeft
              ? renderedRect.width > 0
                ? `calc(${renderedRect.left + (left / 100) * renderedRect.width}px - 24%)`
                : `${left - 24}%`
              : renderedRect.width > 0
                ? `calc(${renderedRect.left + (left / 100) * renderedRect.width}px + 4%)`
                : `${left + 4}%`,
            top:
              renderedRect.height > 0
                ? `${renderedRect.top + ((top + 4) / 100) * renderedRect.height}px`
                : `${top + 4}%`,
          }}
        >
          <div className="mb-2 flex items-center justify-center gap-2 text-xs font-bold">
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
            {[-2, -1, 0, 1, 2].map((dy) =>
              [-2, -1, 0, 1, 2].map((dx) => {
                const pixel =
                  analysis.pixels[selectedY + dy]?.[
                    selectedX + dx
                  ];

                if (!pixel) {
                  return (
                    <div
                      key={`${dx}-${dy}`}
                      className="h-5 w-5 bg-black"
                    />
                  );
                }

                return (
                  <div
                    key={`${dx}-${dy}`}
                    className={`h-5 w-5 ${
                      dx === 0 && dy === 0
                        ? "border border-yellow-400"
                        : ""
                    }`}
                    style={{
                      backgroundColor:
                        `rgb(${pixel.r}, ${pixel.g}, ${pixel.b})`,
                    }}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      {cropAvailable && (
        <div className="mt-1 shrink-0 rounded-lg border border-slate-800 bg-slate-950 px-2 py-1">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {cropAxis === "x"
                ? "Left"
                : "Top"}
            </span>

            <span className="font-semibold text-slate-300">
              {cropAxis === "x"
                ? "Choose horizontal area"
                : "Choose vertical area"}
            </span>

            <span>
              {cropAxis === "x"
                ? "Right"
                : "Bottom"}
            </span>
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
              onCropPositionChange(
                Number(event.target.value) / 100
              )
            }
            onPointerUp={() =>
              onCropPositionCommit(cropPosition)
            }
            onPointerCancel={() =>
              onCropPositionCommit(cropPosition)
            }
            onKeyUp={(event) => {
              if (
                event.key === "ArrowLeft" ||
                event.key === "ArrowRight" ||
                event.key === "Home" ||
                event.key === "End" ||
                event.key === "PageUp" ||
                event.key === "PageDown"
              ) {
                onCropPositionCommit(cropPosition);
              }
            }}
            className="w-full accent-blue-500"
          />
        </div>
      )}
    </div>
  );
}