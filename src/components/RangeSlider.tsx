/**
 * @file src/components/RangeSlider.tsx
 * Renders linked lower and upper range controls.
 *
 * @prop min/max Slider bounds.
 * @prop lowerValue/upperValue Current selected bounds.
 * @prop onLowerChange/onUpperChange Update the selected lower or upper bound.
 */
import { useState } from "react";

type RangeSliderProps = {
  min: number;
  max: number;
  lowerValue: number;
  upperValue: number;
  onLowerChange: (value: number) => void;
  onUpperChange: (value: number) => void;
};

export function RangeSlider({
  min,
  max,
  lowerValue,
  upperValue,
  onLowerChange,
  onUpperChange,
}: RangeSliderProps) {
  const [activeHandle, setActiveHandle] = useState<"lower" | "upper" | null>(
    null,
  );
  const range = Math.max(1, max - min);
  const lowerPosition = Math.max(
    0,
    Math.min(100, ((lowerValue - min) / range) * 100),
  );
  const upperPosition = Math.max(
    0,
    Math.min(100, ((upperValue - min) / range) * 100),
  );

  function updateHandleAtPointer(
    handle: "lower" | "upper",
    clientX: number,
    rect: DOMRect,
  ) {
    if (rect.width === 0) return;

    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const value = Math.round(min + ratio * (max - min));

    if (handle === "lower") {
      onLowerChange(Math.max(min, Math.min(value, upperValue - 1)));
    } else {
      onUpperChange(Math.min(max, Math.max(value, lowerValue + 1)));
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-cyan-300 sm:text-sm">
          Lower threshold
          <span className="ml-1.5 rounded border border-cyan-500/30 bg-slate-950 px-1.5 py-0.5 font-mono text-xs">
            {lowerValue}
          </span>
        </span>
        <span className="text-right text-xs font-semibold text-green-300 sm:text-sm">
          Upper threshold
          <span className="ml-1.5 rounded border border-green-500/30 bg-slate-950 px-1.5 py-0.5 font-mono text-xs">
            {upperValue}
          </span>
        </span>
      </div>

      <div className="group/slider space-y-1">
        <div
          className="relative h-6 touch-none"
          role="group"
          aria-label="Magnitude threshold range"
          onPointerDown={(event) => {
            if (
              event.button !== 0 ||
              (event.target instanceof Element &&
                event.target.closest('input[type="range"]'))
            ) {
              return;
            }

            const rect = event.currentTarget.getBoundingClientRect();
            if (rect.width === 0) return;

            const ratio = Math.max(
              0,
              Math.min(1, (event.clientX - rect.left) / rect.width),
            );
            const clickedValue = Math.round(min + ratio * (max - min));
            const handle =
              Math.abs(clickedValue - lowerValue) <=
              Math.abs(clickedValue - upperValue)
                ? "lower"
                : "upper";

            setActiveHandle(handle);
            event.currentTarget.setPointerCapture(event.pointerId);
            updateHandleAtPointer(handle, event.clientX, rect);
          }}
          onPointerMove={(event) => {
            if (!activeHandle) return;
            updateHandleAtPointer(
              activeHandle,
              event.clientX,
              event.currentTarget.getBoundingClientRect(),
            );
          }}
          onPointerUp={() => setActiveHandle(null)}
          onPointerCancel={() => setActiveHandle(null)}
          onLostPointerCapture={() => setActiveHandle(null)}
        >
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-slate-700" />
          <div
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-cyan-500 to-green-400"
            style={{
              left: `${lowerPosition}%`,
              width: `${upperPosition - lowerPosition}%`,
            }}
          />

          <input
            type="range"
            min={min}
            max={max}
            value={lowerValue}
            onChange={(event) =>
              onLowerChange(
                Math.max(
                  min,
                  Math.min(Number(event.target.value), upperValue - 1),
                ),
              )
            }
            className="dual-range-input dual-range-lower"
            aria-label="Lower threshold"
          />
          <input
            type="range"
            min={min}
            max={max}
            value={upperValue}
            onChange={(event) =>
              onUpperChange(
                Math.min(
                  max,
                  Math.max(Number(event.target.value), lowerValue + 1),
                ),
              )
            }
            className="dual-range-input dual-range-upper"
            aria-label="Upper threshold"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-[10px] leading-relaxed text-slate-400 opacity-0 transition-opacity duration-150 group-hover/slider:opacity-100 group-focus-within/slider:opacity-100 sm:text-xs">
          <p className="text-cyan-100/80">
            <span className="font-semibold text-cyan-300">Lower:</span>{" "}
            Magnitudes below this become black.
          </p>
          <p className="text-right text-green-100/80">
            <span className="font-semibold text-green-300">Upper:</span> This
            magnitude maps to white (255).
          </p>
        </div>
      </div>
    </div>
  );
}
