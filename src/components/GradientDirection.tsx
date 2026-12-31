/**
 * @file src/components/GradientDirection.tsx
 * Renders a direction-colored, magnitude-scaled gradient arrow.
 *
 * @prop direction Gradient angle in radians.
 * @prop magnitude Strength of the selected pixel's edge.
 * @prop maxMagnitude Largest magnitude used to scale the arrow.
 */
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
  const degrees = (direction * 180) / Math.PI;

  const rgb = directionToRgb(direction, magnitude === 0 ? 0 : 200);

  const color = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const ratio = maxMagnitude > 0 ? magnitude / maxMagnitude : 0;

  let arrowSize = 40;

  if (ratio > 0.3) {
    const normalized = Math.min(1, (ratio - 0.3) / 0.4);

    arrowSize = 40 + normalized * 50;
  }

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-2">
      <div
        className="h-13 w-13 rounded-full p-[3px] sm:h-18.5 sm:w-18.5"
        style={{
          background:
            "conic-gradient(from -90deg, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))",
        }}
      >
        <div className="flex h-full w-full items-center justify-center rounded-full border border-slate-700 bg-slate-950">
          <svg
            width={arrowSize}
            height={arrowSize}
            viewBox="0 0 20 20"
            style={{
              color,
              transform: `rotate(${degrees}deg)`,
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
      </div>

      <div className="text-center">
        <div
          className="font-bold transition-[color] duration-300"
          style={{ color }}
        >
          {magnitude === 0 ? "--" : `${degrees.toFixed(1)}°`}
        </div>
      </div>
    </div>
  );
}

