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
  return (
    <div className="space-y-4">
      <div className="group space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold text-cyan-300">
              Lower threshold
            </span>

            <span className="text-xs text-slate-400 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
              Magnitudes below this become black
            </span>
          </div>

          <span className="min-w-14 shrink-0 rounded border border-cyan-500/30 bg-slate-950 px-2 py-1 text-center text-xs text-cyan-300">
            {lowerValue}
          </span>
        </div>

        <input
          type="range"
          min={min}
          max={upperValue - 1}
          value={lowerValue}
          onChange={(event) =>
            onLowerChange(
              Math.min(
                Number(event.target.value),
                upperValue - 1
              )
            )
          }
          className="w-full accent-cyan-500"
          aria-label="Lower threshold"
        />
      </div>

      <div className="group space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold text-green-300">
              Upper threshold
            </span>

            <span className="text-xs text-slate-400 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
              This magnitude maps to white (255)
            </span>
          </div>

          <span className="min-w-14 shrink-0 rounded border border-green-500/30 bg-slate-950 px-2 py-1 text-center text-xs text-green-300">
            {upperValue}
          </span>
        </div>

        <input
          type="range"
          min={lowerValue + 1}
          max={max}
          value={upperValue}
          onChange={(event) =>
            onUpperChange(
              Number(event.target.value)
            )
          }
          className="w-full accent-green-500"
          aria-label="Upper threshold"
        />
      </div>
    </div>
  );
}