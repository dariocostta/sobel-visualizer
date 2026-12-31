/**
 * @file src/components/PipelineCard.tsx
 * Renders a labeled pipeline image card with optional highlighting and expansion.
 *
 * @prop title Card label.
 * @prop imageUrl Image object URL.
 * @prop highlighted Applies the active guided-learning style.
 * @prop displayCrop Defines the source crop used for display.
 * @prop onExpand Receives title and imageUrl when the card is expanded.
 */
import type { DisplayCrop } from "../utils/canvas";
import { getDisplayObjectPosition } from "../utils/canvas";
import { safeFileName } from "../utils/fileName";

type PipelineCardProps = {
  title: string;
  titleColor?: string;
  imageUrl: string;
  highlighted?: boolean;
  displayCrop?: DisplayCrop;
  onExpand?: (title: string, imageUrl: string) => void;
};

export function PipelineCard({
  title,
  titleColor,
  imageUrl,
  highlighted = false,
  displayCrop,
  onExpand,
}: PipelineCardProps) {
  const coverPosition = displayCrop
    ? getDisplayObjectPosition(displayCrop)
    : null;

  return (
    <section
      className={`group flex h-full min-h-0 min-w-0 flex-col rounded-[10px] border border-slate-800/80 bg-slate-900 p-2 shadow-[0_6px_18px_rgba(2,6,23,0.14)] transition-[border-color,box-shadow] duration-200 ${highlighted ? "ring-2 ring-blue-400/80" : "hover:border-slate-600"}`}
    >
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h2
          className="truncate text-sm font-semibold"
          style={titleColor ? { color: titleColor } : undefined}
        >
          {title}
        </h2>

        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={imageUrl}
            download={`${safeFileName(title)}.png`}
            className="tactile-button rounded-md border border-slate-700 px-2 py-1 text-center text-[11px] font-semibold hover:border-blue-500 hover:bg-slate-900"
          >
            Download
          </a>

          <button
            type="button"
            onClick={() => onExpand?.(title, imageUrl)}
            className="tactile-button rounded-md border border-slate-700 px-2 py-1 text-[11px] font-semibold hover:border-blue-500 hover:bg-slate-900"
          >
            Enlarge
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <button
          type="button"
          onClick={() => onExpand?.(title, imageUrl)}
          className="h-full w-full cursor-pointer overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          aria-label={`Enlarge ${title} output`}
        >
          <img
            src={imageUrl}
            alt={title}
            className="block h-full w-full max-h-full max-w-full rounded-lg object-cover"
            style={
              displayCrop
                ? {
                    objectPosition: `${coverPosition!.x * 100}% ${coverPosition!.y * 100}%`,
                  }
                : undefined
            }
          />
        </button>
      </div>
    </section>
  );
}

