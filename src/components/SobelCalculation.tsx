import { directionToRgb } from "../utils/dataToImage";

type SobelCalculationProps = {
  neighborhood: number[][];
  gx: number;
  gy: number;
  magnitude: number;
  direction: number;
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
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span
          className="font-semibold"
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
                    className="rounded border border-slate-800 bg-slate-950 px-1 py-2 text-center text-xs"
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
    <div className="rounded-lg border border-green-500/30 bg-slate-950 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-semibold text-green-400">
          Edge Strength
        </span>

        <span className="rounded border border-green-500 px-2 py-1 font-bold text-green-400">
          {magnitude.toFixed(
            1
          )}
        </span>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-slate-400">
        Edge strength combines the
        horizontal and vertical
        brightness changes.
      </p>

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
            4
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
      className="rounded-lg bg-slate-950 p-4 transition-colors duration-300"
      style={{
        border:
          `1px solid ${color}`,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="font-semibold"
          style={{ color }}
        >
          Gradient Direction
        </span>

        <span
          className="rounded border px-2 py-1 font-bold"
          style={{
            color,
            borderColor:
              color,
          }}
        >
          {hasDirection
            ? `${degrees.toFixed(
                1
              )}°`
            : "No edge"}
        </span>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-slate-400">
        Direction identifies the
        direction of the brightness
        change.
      </p>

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
          className="font-bold"
          style={{ color }}
        >
          {hasDirection
            ? `= ${degrees.toFixed(
                4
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
}: SobelCalculationProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MatrixCalculation
          title="Horizontal Change (Gx)"
          kernel={GX_KERNEL}
          neighborhood={
            neighborhood
          }
          result={gx}
          color="#60A5FA"
        />

        <MatrixCalculation
          title="Vertical Change (Gy)"
          kernel={GY_KERNEL}
          neighborhood={
            neighborhood
          }
          result={gy}
          color="#C084FC"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MagnitudeCalculation
          gx={gx}
          gy={gy}
          magnitude={
            magnitude
          }
        />

        <DirectionCalculation
          gx={gx}
          gy={gy}
          direction={
            direction
          }
          magnitude={
            magnitude
          }
        />
      </div>
    </div>
  );
}