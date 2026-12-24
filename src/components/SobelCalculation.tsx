import { directionToRgb } from "../utils/dataToImage";
import { InfoTooltip } from "./InfoTooltip";

type SobelCalculationProps = {
  neighborhood: number[][];
  gx: number;
  gy: number;
  magnitude: number;
  direction: number;
  stage?: "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
};

const GX_KERNEL = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1],
];

const GY_KERNEL = [
  [-1, -2, -1],
  [0, 0, 0],
  [1, 2, 1],
];

function MatrixCalculation({
  title,
  kernel,
  neighborhood,
  result,
  color,
}: {
  title: string;
  kernel: number[][];
  neighborhood: number[][];
  result: number;
  color: string;
}) {
  return (
    <div className="space-y-1.5 sm:space-y-2">
      <div className="flex items-center justify-between">
        <span
          className="font-semibold transition-[color] duration-300"
          style={{ color }}
        >
          {title}
        </span>

        <span
          className="rounded border px-2 py-1 font-bold"
          style={{
            color,
            borderColor:
              color,
          }}
        >
          {result > 0
            ? "+"
            : ""}
          {result.toFixed(0)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1">
        {neighborhood.map(
          (row, rowIndex) =>
            row.map(
              (
                pixel,
                columnIndex
              ) => {
                const kernelValue =
                  kernel[
                    rowIndex
                  ][
                    columnIndex
                  ];

                return (
                  <div
                    key={`${rowIndex}-${columnIndex}`}
                    className="rounded border border-slate-800 bg-slate-950 px-1 py-1 text-center text-[10px] sm:py-2 sm:text-xs"
                  >
                    <span
                      className="font-semibold"
                      style={{
                        color,
                      }}
                    >
                      {kernelValue >
                      0
                        ? "+"
                        : ""}
                      {kernelValue}
                    </span>

                    <span className="mx-1 text-slate-500">
                      ×
                    </span>

                    <span className="text-slate-200">
                      {pixel}
                    </span>
                  </div>
                );
              }
            )
        )}
      </div>
    </div>
  );
}

function MagnitudeCalculation({
  gx,
  gy,
  magnitude,
}: {
  gx: number;
  gy: number;
  magnitude: number;
}) {
  return (
    <div className="rounded-lg border border-green-500/30 bg-slate-950 p-2 sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-green-400">
            Edge Strength
          </span>
          <InfoTooltip
            label="Explain magnitude"
            text="Combines the horizontal and vertical brightness changes. A larger magnitude means a stronger edge. Gx and Gy are raw sums; magnitude combines them geometrically."
          />
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div>
          Magnitude =
          √(Gx² + Gy²)
        </div>

        <div className="font-mono text-slate-300">
          √({gx.toFixed(
            0
          )}² +
          {gy.toFixed(
            0
          )}²)
        </div>

        <div className="font-bold text-green-400">
          =
          {magnitude.toFixed(
            2
          )}
        </div>
      </div>
    </div>
  );
}

function DirectionCalculation({
  gx,
  gy,
  direction,
  magnitude,
}: {
  gx: number;
  gy: number;
  direction: number;
  magnitude: number;
}) {
  const degrees =
    (direction * 180) /
    Math.PI;

  const rgb =
    directionToRgb(
      direction,
      magnitude === 0
        ? 0
        : 180
    );

  const color =
    magnitude === 0
      ? "rgb(80, 80, 80)"
      : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const hasDirection =
    magnitude !== 0;

  return (
    <div
      className="rounded-lg bg-slate-950 p-2 transition-[border-color,color] duration-300 sm:p-4"
      style={{
        border:
          `1px solid ${color}`,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="font-semibold transition-[color] duration-300"
            style={{ color }}
          >
            Gradient Direction
          </span>
          <InfoTooltip
            label="Explain gradient direction"
            text="Direction of the brightness change. The angle describes edge direction. Zero degrees is horizontal change and 90 degrees is vertical change. It is calculated with atan2(Gy, Gx)."
          />
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div>
          Direction =
          atan2(Gy, Gx)
        </div>

        <div className="font-mono text-slate-300">
          atan2(
          {gy.toFixed(
            0
          )},
          {gx.toFixed(
            0
          )}
          )
        </div>

        <div
          className="font-bold transition-[color] duration-300"
          style={{ color }}
        >
          {hasDirection
            ? `= ${degrees.toFixed(
                2
              )}°`
            : "= No direction"}
        </div>
      </div>
    </div>
  );
}

export function SobelCalculation({
  neighborhood,
  gx,
  gy,
  magnitude,
  direction,
  stage,
}: SobelCalculationProps) {
  return (
    <div className="space-y-2 sm:space-y-4">
      <h3
        id="sobel-kernel-title"
        data-guided-target="kernels"
        className={`border-b border-slate-800 pb-2 text-center text-sm font-bold tracking-wide text-slate-200 ${
          stage === "kernels"
            ? "rounded-md bg-blue-500/15 px-2 py-1 text-blue-300"
            : ""
        }`}
      >
        Applying the Sobel Kernels
      </h3>

      <div className="grid grid-cols-1 gap-2 sm:gap-4 min-[700px]:grid-cols-2 min-[1280px]:grid-cols-1 min-[1480px]:grid-cols-2">
        <div
          id="horizontal-convolution"
          data-guided-target="convolution"
          className={stage === "convolution" || stage === "kernels" ? "rounded-lg ring-2 ring-blue-400/60" : ""}
        >
          <MatrixCalculation
            title="Horizontal"
            kernel={GX_KERNEL}
            neighborhood={neighborhood}
            result={gx}
            color="#60A5FA"
          />
        </div>

        <div
          id="vertical-convolution"
          className={stage === "convolution" || stage === "kernels" ? "rounded-lg ring-2 ring-purple-400/60" : ""}
        >
          <MatrixCalculation
            title="Vertical"
            kernel={GY_KERNEL}
            neighborhood={neighborhood}
            result={gy}
            color="#C084FC"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:gap-4 min-[700px]:grid-cols-2 min-[1280px]:grid-cols-1 min-[1480px]:grid-cols-2">
        <div
          id="magnitude-calculation"
          data-guided-target="magnitude"
          className={stage === "magnitude" ? "rounded-lg ring-2 ring-green-400/70" : ""}
        >
          <MagnitudeCalculation
            gx={gx}
            gy={gy}
            magnitude={magnitude}
          />
        </div>

        <div
          id="direction-calculation"
          className={stage === "magnitude" ? "rounded-lg ring-2 ring-amber-400/50" : ""}
        >
          <DirectionCalculation
            gx={gx}
            gy={gy}
            direction={direction}
            magnitude={magnitude}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-3 text-xs text-slate-400">
        <span>Image normalization</span>
        <InfoTooltip
          label="Explain image normalization"
          text="Gx and Gy are raw sums. Magnitude is sqrt(Gx² + Gy²). The output images normalize values to 0–255 for display, while the calculation boxes keep raw magnitudes."
        />
      </div>
    </div>
  );
}