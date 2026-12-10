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

function getDirectionArrow(angleDegrees: number) {
  if (angleDegrees >= -22.5 && angleDegrees < 22.5) {
    return "→";
  }

  if (angleDegrees >= 22.5 && angleDegrees < 67.5) {
    return "↘";
  }

  if (angleDegrees >= 67.5 && angleDegrees < 112.5) {
    return "↓";
  }

  if (angleDegrees >= 112.5 && angleDegrees < 157.5) {
    return "↙";
  }

  if (angleDegrees >= 157.5 || angleDegrees < -157.5) {
    return "←";
  }

  if (angleDegrees >= -157.5 && angleDegrees < -112.5) {
    return "↖";
  }

  if (angleDegrees >= -112.5 && angleDegrees < -67.5) {
    return "↑";
  }

  return "↗";
}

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

  const arrow =
    getDirectionArrow(directionDegrees);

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
    <div className="grid grid-cols-2 gap-4">

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Position
        </p>

        <p className="mt-1 text-2xl font-bold">
          ({x}, {y})
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Grayscale
        </p>

        <p className="mt-1 text-2xl font-bold">
          {gray.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Gx
        </p>

        <p className="mt-1 text-2xl font-bold text-blue-400">
          {gx > 0 ? "+" : ""}
          {gx.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Gy
        </p>

        <p className="mt-1 text-2xl font-bold text-purple-400">
          {gy > 0 ? "+" : ""}
          {gy.toFixed(0)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Magnitude
        </p>

        <p className="mt-1 text-2xl font-bold text-green-400">
          {magnitude.toFixed(1)}
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
        <p className="text-xs text-slate-400">
          Direction
        </p>

        <div className="mt-1 flex items-center gap-3">
          <span className="text-3xl" style={{color: cssColor}}>
            {arrow}
          </span>

          <span className="text-2xl font-bold" style={{color: cssColor}}>
            {directionDegrees.toFixed(1)}°
          </span>
        </div>
      </div>

    </div>
  );
}