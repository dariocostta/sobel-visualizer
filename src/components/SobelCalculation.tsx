/**
 * @file src/components/SobelCalculation.tsx
 * Explains Sobel convolution, magnitude, gradient direction, and thresholding
 * for a selected 3x3 pixel neighborhood.
 *
 * @prop neighborhood 3x3 grayscale pixel values.
 * @prop gx/gy Horizontal and vertical Sobel sums.
 * @prop magnitude Combined gradient magnitude.
 * @prop direction Gradient angle in radians.
 * @prop maxMagnitude Largest magnitude used for display scaling.
 * @prop stage Optional guided-learning stage.
 */
import {
  directionToRgb,
  magnitudeToPixelValue,
} from "../utils/dataToImage";
import { GradientDirection } from "./GradientDirection";
import { InfoTooltip } from "./InfoTooltip";
import { MathExpression } from "./MathExpression";
import type { OutputSettings } from "../hooks/useSobelVisualizer";

const GX_MATH_COLOR = "#93c5fd";
const GY_MATH_COLOR = "#d8b4fe";

type SobelCalculationProps = {
  neighborhood: number[][];
  gx: number;
  gy: number;
  magnitude: number;
  direction: number;
  maxMagnitude: number;
  appliedSettings: OutputSettings;
  stage?:
    "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
};

const KX_KERNEL = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1],
];

const KY_KERNEL = [
  [-1, -2, -1],
  [0, 0, 0],
  [1, 2, 1],
];

function MatrixCalculation({
  title,
  resultName,
  kernel,
  neighborhood,
  result,
  color,
}: {
  title: string;
  resultName: string;
  kernel: number[][];
  neighborhood: number[][];
  result: number;
  color: string;
}) {
  const mathResultName = resultName === "K_x" ? "G_x" : "G_y";
  const explanation =
    resultName === "K_x"
      ? "Measures left-to-right brightness changes, highlighting vertical edges."
      : "Measures top-to-bottom brightness changes, highlighting horizontal edges.";

  return (
    <div className="space-y-1.5 rounded-[10px] bg-[#101e35]/95 p-2 shadow-[0_0_20px_2px_rgba(2,6,23,0.38)] sm:space-y-2 sm:p-4 min-[1281px]:h-full">
      <div className="flex items-center gap-2">
        <span
          className="font-semibold transition-[color] duration-300"
          style={{ color }}
        >
          {title}
        </span>
        <InfoTooltip
          label={`Explain ${title} Sobel kernel`}
          text={
            <>
              <span className="mb-2 block font-semibold text-slate-200">
                <MathExpression expression={`${resultName}`} /> Sobel kernel
              </span>
              <span className="grid grid-cols-3 gap-1 rounded-md bg-slate-900/80 p-1 text-center font-mono text-slate-200">
                {kernel.map((row, rowIndex) =>
                  row.map((value, columnIndex) => (
                    <span
                      key={`${rowIndex}-${columnIndex}`}
                      className="rounded bg-slate-800/70 px-1 py-0.5"
                      style={{ color }}
                    >
                      {value >= 0 ? `+${value}` : value}
                    </span>
                  )),
                )}
              </span>
              <span className="mt-2 block">{explanation}</span>
              <span className="mt-2 block">
                {" "}
                <MathExpression
                  expression={`\\textcolor{${color}}{ ${mathResultName} = \\sum(A \\odot ${resultName})  }`}
                />
              </span>
            </>
          }
        />
      </div>

      <div className="grid grid-cols-3 gap-1 px-1 py-1">
        {neighborhood.map((row, rowIndex) =>
          row.map((pixel, columnIndex) => {
            const kernelValue = kernel[rowIndex][columnIndex];

            return (
              <div
                key={`${rowIndex}-${columnIndex}`}
                className="text-center font-mono text-[12px] tabular-nums sm:py-1 xl:text-[14px]"
              >
                <span
                  className="font-semibold"
                  style={{
                    color,
                  }}
                >
                  {kernelValue >= 0 ? "+" : ""}
                  {kernelValue}
                </span>

                <span className="mx-0 text-slate-500">×</span>

                <span className="text-slate-200">{pixel}</span>
              </div>
            );
          }),
        )}
      </div>

      <div className="flex justify-center">
        <span
          className="rounded-md border px-2 py-1 font-mono text-sm font-bold tabular-nums shadow-[0_2px_8px_rgba(2,6,23,0.16)]"
          style={{
            color,
            borderColor: color,
          }}
        >
          <MathExpression
            expression={`\\textcolor{${color}}{${mathResultName} = ${result > 0 ? "+" : ""}${result.toFixed(0)}}`}
          />
        </span>
      </div>
    </div>
  );
}

function MagnitudeCalculation({
  gx,
  gy,
  magnitude,
  maxMagnitude,
  appliedSettings,
}: {
  gx: number;
  gy: number;
  magnitude: number;
  maxMagnitude: number;
  appliedSettings: OutputSettings;
}) {
  const formattedGx = gx < 0 ? `(${gx.toFixed(0)})` : gx.toFixed(0);
  const formattedGy = gy < 0 ? `(${gy.toFixed(0)})` : gy.toFixed(0);
  const pixelValue = magnitudeToPixelValue(
    magnitude,
    appliedSettings.lowerThreshold,
    appliedSettings.upperThreshold,
    maxMagnitude,
    appliedSettings.discardAboveUpper,
  );
  const isDrawn = pixelValue > 0;
  const effectiveUpper = Math.min(
    appliedSettings.upperThreshold,
    maxMagnitude,
  );
  const verdict = isDrawn
    ? `Above ${appliedSettings.lowerThreshold}, drawn`
    : magnitude <= appliedSettings.lowerThreshold
      ? `At or below ${appliedSettings.lowerThreshold}, not drawn`
      : `At or above ${effectiveUpper}, not drawn`;

  return (
    <div
      className={`rounded-[10px] border p-2 shadow-[0_0_20px_2px_rgba(2,6,23,0.38)] sm:p-4 min-[1281px]:h-full ${
        isDrawn
          ? "border-green-500/60 bg-green-950/35"
          : "border-slate-600/70 bg-slate-800/50"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`font-semibold ${isDrawn ? "text-green-400" : "text-slate-400"}`}
          >
            Magnitude (M)
          </span>
          <InfoTooltip
            label="Explain magnitude"
            text={
              <>
                Combines the horizontal and vertical brightness changes. A
                larger magnitude means a stronger edge.{" "}
                <MathExpression
                  expression={`\\textcolor{${GX_MATH_COLOR}}{G_x}`}
                />{" "}
                and{" "}
                <MathExpression
                  expression={`\\textcolor{${GY_MATH_COLOR}}{G_y}`}
                />{" "}
                are raw sums, magnitude combines them geometrically.
              </>
            }
          />
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-center">
          <MathExpression
            expression={`\\text{M} = \\sqrt{\\textcolor{${GX_MATH_COLOR}}{G_x}^2 + \\textcolor{${GY_MATH_COLOR}}{G_y}^2}`}
          />
        </div>

        <div className="flex justify-center font-mono text-slate-300">
          <MathExpression
            expression={`\\sqrt{\\textcolor{${GX_MATH_COLOR}}{${formattedGx}}^2 + \\textcolor{${GY_MATH_COLOR}}{${formattedGy}}^2}`}
          />
        </div>

        <div className="flex justify-center rounded-md px-2 py-1 font-mono text-sm font-bold">
          <MathExpression
            expression={`\\textcolor{${isDrawn ? "#4ade80" : "#94a3b8"}}{= ${magnitude.toFixed(2)}}`}
          />
        </div>
      </div>
      <p
        className={`mt-1 text-center text-xs font-semibold ${
          isDrawn ? "text-green-300" : "text-slate-400"
        }`}
      >
        {verdict}
      </p>
    </div>
  );
}

function DirectionCalculation({
  direction,
  magnitude,
  maxMagnitude,
}: {
  direction: number;
  magnitude: number;
  maxMagnitude: number;
}) {
  const rgb = directionToRgb(direction, magnitude === 0 ? 0 : 180);

  const color =
    magnitude === 0 ? "rgb(80, 80, 80)" : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  return (
    <div className="rounded-[10px] bg-[#101e35]/95 p-2 shadow-[0_0_20px_2px_rgba(2,6,23,0.38)] transition-[color] duration-200 sm:p-4 min-[1281px]:h-full">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="font-semibold transition-[color] duration-300"
            style={{ color }}
          >
            Direction
          </span>
          <InfoTooltip
            label="Explain gradient direction"
            text={
              <>
                Gradient Direction, which way the image gets brighter most
                rapidly from this pixel. It is calculated with:<br/>
                <MathExpression
                  expression={`\\operatorname{atan2}(\\textcolor{${GY_MATH_COLOR}}{G_y}, \\textcolor{${GX_MATH_COLOR}}{G_x})`}
                />
                .
              </>
            }
          />
        </div>
      </div>

      <GradientDirection
        direction={direction}
        magnitude={magnitude}
        maxMagnitude={maxMagnitude}
      />
    </div>
  );
}

export function SobelCalculation({
  neighborhood,
  gx,
  gy,
  magnitude,
  direction,
  maxMagnitude,
  stage,
  appliedSettings,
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
        Applying the Sobel Kernels{" "}
        <MathExpression expression={`\\textcolor{${GX_MATH_COLOR}}{K_x}`} /> and{" "}
        <MathExpression expression={`\\textcolor{${GY_MATH_COLOR}}{K_y}`} />
      </h3>

      <div className="grid grid-cols-1 gap-2 px-1 sm:gap-4 min-[700px]:grid-cols-2 min-[1280px]:grid-cols-1 min-[1640px]:grid-cols-2 min-[1281px]:auto-rows-fr">
        <div
          id="horizontal-convolution"
          data-guided-target="convolution"
          className={
            stage === "convolution" || stage === "kernels"
              ? "rounded-lg ring-2 ring-blue-400/60"
              : ""
          }
        >
          <MatrixCalculation
            title="Horizontal"
            resultName="K_x"
            kernel={KX_KERNEL}
            neighborhood={neighborhood}
            result={gx}
            color="#60A5FA"
          />
        </div>

        <div
          id="vertical-convolution"
          className={
            stage === "convolution" || stage === "kernels"
              ? "rounded-lg ring-2 ring-purple-400/60"
              : ""
          }
        >
          <MatrixCalculation
            title="Vertical"
            resultName="K_y"
            kernel={KY_KERNEL}
            neighborhood={neighborhood}
            result={gy}
            color="#C084FC"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 px-1 sm:gap-4 min-[700px]:grid-cols-2 min-[1280px]:grid-cols-1 min-[1480px]:grid-cols-2">
        <div
          id="magnitude-calculation"
          data-guided-target="magnitude"
          className={
            stage === "magnitude" ? "rounded-lg ring-2 ring-green-400/70" : ""
          }
        >
          <MagnitudeCalculation
            gx={gx}
            gy={gy}
            magnitude={magnitude}
            maxMagnitude={maxMagnitude}
            appliedSettings={appliedSettings}
          />
        </div>

        <div
          id="direction-calculation"
          className={
            stage === "magnitude" ? "rounded-lg ring-2 ring-amber-400/50" : ""
          }
        >
          <DirectionCalculation
            direction={direction}
            magnitude={magnitude}
            maxMagnitude={maxMagnitude}
          />
        </div>
      </div>

      <p className="border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
        Output images are normalized to 0–255 for display, the calculations
        above show the raw values.
      </p>
    </div>
  );
}
