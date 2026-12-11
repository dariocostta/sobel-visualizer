import { directionToRgb } from "../utils/dataToImage";

type GradientDirectionProps = {
  direction: number;
  magnitude: number;
};

export function GradientDirection({
  direction,
  magnitude,
}: GradientDirectionProps) {
  const degrees =
    (direction * 180) / Math.PI;

  const rgb =
    directionToRgb(
      direction,
      magnitude == 0 ? 0 : 200
    );

  const color = `rgb(
    ${rgb.r},
    ${rgb.g},
    ${rgb.b}
  )`;

  return (
    <div className="flex flex-col items-center gap-2">

      <div className="text-xs text-slate-400">
        Gradient Direction
      </div>

      <div
        className="
          flex
          items-center
          justify-center
          rounded-full
          border
          border-slate-700
          bg-slate-950
        "
        style={{
          width: 90,
          height: 90,
        }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 20 20"
          style={{
            color,
            transform: `rotate(${degrees}deg)`,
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
      </div>

      <div
        className="font-bold"
        style={{ color }}
      >
        {degrees.toFixed(1)}°
      </div>

    </div>
  );
}