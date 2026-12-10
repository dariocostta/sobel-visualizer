import {
  directionToRgb,
} from "../utils/dataToImage";

type PixelInspectorProps = {
  x: number;
  y: number;

  gray: number;
  gx: number;
  gy: number;
  magnitude: number;
  direction: number;
};

export function PixelInspector({
  x,
  y,
  gray,
  gx,
  gy,
  magnitude,
  direction,
}: PixelInspectorProps) {

  const directionDegrees =
    (direction * 180) / Math.PI;

  const directionColor =
  directionToRgb(
    direction,
    magnitude
  );

  const cssColor = `rgb(
    ${directionColor.r},
    ${directionColor.g},
    ${directionColor.b}
  )`;

  return (
    <div className="grid grid-cols-2 gap-2">

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Position
        </p>

        <p className="mt-1 text-lg font-bold">
          ({x}, {y})
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Grayscale
        </p>

        <p className="mt-1 text-lg font-bold">
          {gray.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Gx
        </p>

        <p className="mt-1 text-lg font-bold text-blue-400">
          {gx > 0 ? "+" : ""}
          {gx.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Gy
        </p>

        <p className="mt-1 text-lg font-bold text-purple-400">
          {gy > 0 ? "+" : ""}
          {gy.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Magnitude
        </p>

        <p className="mt-1 text-lg font-bold text-green-400">
          {magnitude.toFixed(1)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-1">
        <p className="text-xs text-slate-400">
          Direction
        </p>

        <div className="mt-1 flex items-center gap-2">
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          style={{
            color: cssColor,
            transform: `rotate(${directionDegrees}deg)`,
          }}
        >
          <path
            d="M4 10 H16 M12 6 L16 10 L12 14"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

          <span className="text-lg font-bold" style={{color: cssColor}}>
            {directionDegrees.toFixed(1)}°
          </span>
        </div>
      </div>

    </div>
  );
}