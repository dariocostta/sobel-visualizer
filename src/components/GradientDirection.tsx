import { directionToRgb } from "../utils/dataToImage";

type GradientDirectionProps = {
  direction: number;
  magnitude: number;
  maxMagnitude: number;
};

export function GradientDirection({
  direction,
  magnitude,
  maxMagnitude,
}: GradientDirectionProps) {
  const degrees =
    (direction * 180) /
    Math.PI;

  const rgb =
    directionToRgb(
      direction,
      magnitude === 0
        ? 0
        : 200
    );

  const color =
    `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const ratio =
    maxMagnitude > 0
      ? magnitude /
        maxMagnitude
      : 0;

  let arrowSize = 40;

  if (ratio > 0.3) {
    const normalized =
      Math.min(
        1,
        (ratio - 0.3) /
          0.4
      );

    arrowSize =
      40 +
      normalized * 50;
  }

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-4">
      <div className="text-xs font-semibold text-slate-300">
        Gradient Direction
      </div>

      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-700 bg-slate-950 sm:h-22.5 sm:w-22.5">
        <svg
          width={arrowSize}
          height={arrowSize}
          viewBox="0 0 20 20"
          style={{
            color,
            transform:
              `rotate(${degrees}deg)`,
            transition: `
              transform 200ms ease-in-out,
              color 200ms ease-in-out,
              width 200ms ease,
              height 200ms ease
            `,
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

      <div className="text-center">
        <div
          className="font-bold transition-[color] duration-300"
          style={{ color }}
        >
          {magnitude === 0
            ? "--"
            : `${degrees.toFixed(1)}°`}
        </div>

        <div className="text-xs text-slate-400">
          Direction of strongest change
        </div>
      </div>
    </div>
  );
}