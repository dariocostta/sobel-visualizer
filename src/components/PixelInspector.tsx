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

function Channel({
  label,
  value,
  color,
}: ChannelProps) {
  const percentage = Math.max(
    0,
    Math.min(100, (value / 255) * 100)
  );

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="
          flex
          h-6
          w-6
          sm:h-8
          sm:w-8
          shrink-0
          items-center
          justify-center
          rounded-md
          border
          border-slate-700
          bg-slate-950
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

export function PixelInspector({
  x,
  y,
  gray,
  r,
  g,
  b,
  highlighted = false,
}: PixelInspectorProps) {
  const grayscale = Math.max(
    0,
    Math.min(255, Math.round(gray))
  );

  const grayPercentage =
    (grayscale / 255) * 100;

  return (
    <div className="min-w-0 space-y-1.5 sm:space-y-3">
      {/* Position and grayscale */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        <div
          className="
            min-w-0
            rounded-lg
            border
            border-slate-700
            bg-slate-950
            p-2
            sm:p-3
            col-span-1
          "
        >
          <div className="mb-1 text-[10px] text-slate-400 sm:mb-2 sm:text-xs">
            Position
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1 font-mono text-sm font-bold sm:gap-2 sm:text-lg">
            <span className="text-blue-400">
              {x}
            </span>

            <span className="text-slate-600">
              ,
            </span>

            <span className="text-purple-400">
              {y}
            </span>
          </div>
        </div>
        <div
          className="
          min-w-0
          rounded-lg
          border
          border-slate-700
          bg-slate-950
          p-2
          sm:p-3
          col-span-3
                  "
        >
          <div className="mb-1.5 flex items-center justify-between sm:mb-3">
            <span className="text-xs text-slate-400">
              Grayscale
            </span>

            <span className="font-mono text-sm font-bold text-cyan-400">
              {grayscale}
            </span>
          </div>

          <div
            className="
            relative
            h-4
            sm:h-5
            rounded-md
            border
            border-slate-700
          "
            style={{
              background:
                "linear-gradient(to right, #000000, #ffffff)",
            }}
          >
            <div
              className="
              absolute
              -top-1
              h-5
              sm:h-7
              w-1
              -translate-x-1/2
              rounded-full
              border
              border-cyan-200
              bg-cyan-400
              shadow-[0_0_8px_rgba(34,211,238,0.8)]
              transition-[left]
              duration-300
              ease-in-out
            "
              style={{
                left: `${grayPercentage}%`,
              }}
            />
          </div>

          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500 sm:mt-2 sm:text-xs">
            <span>0</span>
            <span>128</span>
            <span>255</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {/* RGB channels */}
        <div
          className="
          min-w-0
          rounded-lg
          border
          border-slate-700
          bg-slate-950
          p-2
          sm:p-3
        "
        >
          <div className="mb-2 flex items-center justify-between sm:mb-4">
            <span className="text-xs text-slate-400">
              RGB
            </span>

            <span className="font-mono text-xs text-slate-500">
              0–255
            </span>
          </div>

          <div className="space-y-1.5 sm:space-y-3">
            <Channel
              label="R"
              value={r}
              color="#f87171"
            />

            <Channel
              label="G"
              value={g}
              color="#4ade80"
            />

            <Channel
              label="B"
              value={b}
              color="#60a5fa"
            />
          </div>
        </div>

        {/* Visual conversion */}
        <div
          className={`
          min-w-0
          rounded-lg
          border
          border-slate-700
          bg-slate-950
          p-3
          ${highlighted ? "ring-2 ring-cyan-400/80 ring-offset-2 ring-offset-slate-950" : ""}
        `}
        >
          <div className="mb-4 text-xs text-slate-400">
            RGB → Grayscale
          </div>

          <div
            className="
            flex
            flex-wrap
            items-center
            justify-center
            gap-3
          "
          >
            {/* RGB input */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="
                h-14
                w-14
                rounded-lg
                border
                border-slate-600
              "
                style={{
                  backgroundColor: `rgb(${r}, ${g}, ${b})`,
                }}
              />

              <span className="text-xs text-slate-400">
                RGB
              </span>
            </div>

            {/* Conversion */}
            <div className="flex flex-col items-center gap-1">
              <div className="font-mono text-xs text-slate-300">
                R + G + B
              </div>

              <div className="h-px w-full bg-slate-500" />

              <div className="font-mono text-xs text-slate-300">
                3
              </div>

              <div className="text-xl text-cyan-400">
                →
              </div>
            </div>

            {/* Grayscale output */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="
                h-14
                w-14
                rounded-lg
                border
                border-slate-600
              "
                style={{
                  backgroundColor: `rgb(${grayscale}, ${grayscale}, ${grayscale})`,
                }}
              />

              <span className="font-mono text-xs font-bold text-cyan-400">
                {grayscale}
              </span>
            </div>
          </div>

          {/* Numerical calculation */}
          <div
            className="
            mt-4
            rounded-md
            border
            border-slate-800
            bg-slate-900
            p-2
            text-center
            font-mono
            text-xs
          "
          >
            <span className="text-slate-400">
              {"("}
            </span>
            <span className="text-red-400">
              {r}
            </span>

            <span className="text-slate-400">
              {" + "}
            </span>

            <span className="text-green-400">
              {g}
            </span>

            <span className="text-slate-400">
              {" + "}
            </span>

            <span className="text-blue-400">
              {b}
            </span>

            <span className="text-slate-400">
              {") / 3 = "}
            </span>

            <span className="font-bold text-cyan-400">
              {grayscale}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
