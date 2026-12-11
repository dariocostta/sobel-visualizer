type RangeSliderProps = {
  min: number;
  max: number;
  lowerValue: number;
  upperValue: number;
  isBinary: boolean;
  onLowerChange: (value: number) => void;
  onUpperChange: (value: number) => void;
};

export function RangeSlider({
  min,
  max,
  lowerValue,
  upperValue,
  isBinary,
  onLowerChange,
  onUpperChange,
}: RangeSliderProps) {
  return (
    <div className="space-y-4">

      <div className="flex items-center justify-between">
        <span className="text-xs text-cyan-400">
          Bottom
        </span>

        <span className="rounded border border-cyan-500/30 bg-slate-950 px-2 py-1 text-xs text-cyan-400">
          {lowerValue}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={
          isBinary
            ? max
            : upperValue - 1
        }
        value={lowerValue}
        onChange={(e) =>
          onLowerChange(Number(e.target.value))
        }
        className="w-full accent-cyan-500"
      />

      {!isBinary && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-xs text-green-400">
              Top
            </span>

            <span className="rounded border border-green-500/30 bg-slate-950 px-2 py-1 text-xs text-green-400">
              {upperValue}
            </span>
          </div>

          <input
            type="range"
            min={lowerValue + 1}
            max={max}
            value={upperValue}
            onChange={(e) =>
              onUpperChange(Number(e.target.value))
            }
            className="w-full accent-green-500"
          />
        </>
      )}
    </div>
  );
}