type SobelCalculationProps = {
  neighborhood: number[][];
  gx: number;
  gy: number;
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
            borderColor: color,
          }}
        >
          {result > 0 ? "+" : ""}
          {result.toFixed(0)}
        </span>
      </div>

  <div className="grid grid-cols-3 gap-1">

      {neighborhood.map((row, rowIndex) =>
        row.map((pixel, columnIndex) => {
          const kernelValue =
            kernel[rowIndex][columnIndex];

          return (
            <div
              key={`${rowIndex}-${columnIndex}`}
              className="
                rounded
                border
                border-slate-800
                bg-slate-950
                px-1
                py-2
                text-center
                text-xs
              "
            >
              <span
                className="font-semibold"
                style={{ color }}
              >
                {kernelValue > 0 ? "+" : ""}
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
        })
      )}

    </div>


    </div>
  );
}

export function SobelCalculation({
  neighborhood,
  gx,
  gy,
}: SobelCalculationProps) {
  return (
    <div className="space-y-4">

      <MatrixCalculation
        title="Sobel X"
        kernel={GX_KERNEL}
        neighborhood={neighborhood}
        result={gx}
        color="#60A5FA"
      />

      <MatrixCalculation
        title="Sobel Y"
        kernel={GY_KERNEL}
        neighborhood={neighborhood}
        result={gy}
        color="#C084FC"
      />

    </div>
  );
}