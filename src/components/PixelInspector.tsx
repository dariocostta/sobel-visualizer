/**
 * @file src/components/PixelInspector.tsx
 * Displays coordinates and RGB/grayscale values for a selected pixel.
 *
 * @prop x/y Pixel coordinates.
 * @prop r/g/b Pixel RGB channels.
 * @prop gray Pixel grayscale value.
 * @prop highlighted Applies the guided-learning highlight style.
 */
type PixelInspectorProps = {
  x: number;
  y: number;
  gray: number;
  r: number;
  g: number;
  b: number;
  highlighted?: boolean;
};

type ChannelProps = {
  label: string;
  value: number;
  color: string;
};

function Channel({ label, value, color }: ChannelProps) {
  const percentage = Math.max(0, Math.min(100, (value / 255) * 100));

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div
        className="
          flex
          h-6
          w-6
          sm:h-7
          sm:w-7
          shrink-0
          items-center
          justify-center
          rounded-[10px]
          text-sm
          font-bold
        "
        style={{ color }}
      >
        {label}
      </div>

      <div
        className="
          relative
          h-3
          min-w-0
          flex-1
          overflow-hidden
          rounded-full
          bg-slate-800
        "
      >
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>

      <span className="w-9 shrink-0 text-right font-mono text-sm text-slate-200">
        {value}
      </span>
    </div>
  );
}

function Swatch({
  color,
  label,
  description,
}: {
  color: string;
  label: string;
  description: string;
}) {
  return (
    <div className="flex w-16 flex-col items-center gap-1">
      <span
        role="img"
        aria-label={description}
        className="h-11 w-11 rounded-lg border border-slate-600"
        style={{ backgroundColor: color }}
      />
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}

export function PixelInspector({
  x,
  y,
  gray,
  r,
  g,
  b,
  highlighted = false,
}: PixelInspectorProps) {
  const grayscale = Math.max(0, Math.min(255, Math.round(gray)));
  const average = (r + g + b) / 3;
  const hasFractionalAverage = !Number.isInteger(average);

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-y-auto p-2">
      <div className="my-auto flex min-w-0 flex-col gap-3">
        <div className="flex shrink-0 items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-200">Selected pixel</h3>
          <span className="font-mono text-sm font-bold">
            <span className="text-slate-400">x </span>
            <span className="text-blue-400">{x}</span>
            <span className="text-slate-500">, y </span>
            <span className="text-purple-400">{y}</span>
          </span>
        </div>

        <div className="min-w-0 shrink-0">
          <div className="mb-1">
            <span className="text-xs font-semibold text-slate-200">RGB</span>
          </div>

          <div className="space-y-1">
            <Channel label="R" value={r} color="#f87171" />
            <Channel label="G" value={g} color="#4ade80" />
            <Channel label="B" value={b} color="#60a5fa" />
          </div>
        </div>

        <div
          className={`flex w-full flex-col items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-3 ${
            highlighted
              ? "ring-2 ring-cyan-400/80 ring-offset-2 ring-offset-slate-950"
              : ""
          }`}
        >
          <span className="w-full text-xs font-semibold text-slate-200">
            Grayscale conversion
          </span>
          <div className="flex items-start justify-center gap-3">
            <Swatch
              color={`rgb(${r}, ${g}, ${b})`}
              label="RGB"
              description={`Original RGB color ${r}, ${g}, ${b}`}
            />

            <div className="flex h-11 flex-col items-center justify-center text-slate-400">
              <span className="text-xs">average</span>
              <svg
                aria-hidden="true"
                className="h-3 w-24"
                viewBox="0 0 96 12"
                fill="none"
              >
                <path
                  d="M1 6H94M89 2L94 6L89 10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <Swatch
              color={`rgb(${grayscale}, ${grayscale}, ${grayscale})`}
              label="Grayscale"
              description={`Grayscale value ${grayscale}`}
            />
          </div>

          <div className="text-center font-mono text-sm text-slate-400">
            (<span className="text-red-400">{r}</span> +{" "}
            <span className="text-green-400">{g}</span> +{" "}
            <span className="text-blue-400">{b}</span>) / 3 ={" "}
            {hasFractionalAverage && (
              <>
                <span className="text-slate-300">{average.toFixed(2)}</span>{" "}
                ≈{" "}
              </>
            )}
            <span className="font-bold text-cyan-400">{grayscale}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
