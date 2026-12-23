import type { DisplayCrop } from "../utils/canvas";
import { getDisplayObjectPosition } from "../utils/canvas";

type PipelineCardProps = {
  title: string;
  imageUrl: string;
  highlighted?: boolean;
  displayCrop?: DisplayCrop;
  onExpand?: (title: string, imageUrl: string) => void;
};

function safeFileName(title: string) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PipelineCard({
  title,
  imageUrl,
  highlighted = false,
  displayCrop,
  onExpand,
}: PipelineCardProps) {
  const coverPosition =
    displayCrop
      ? getDisplayObjectPosition(displayCrop)
      : null;

  return (
    <section className={`group flex h-full min-h-0 min-w-0 flex-col rounded-lg border border-slate-800 bg-slate-950 p-2 ${highlighted ? "ring-2 ring-blue-400" : ""}`}>
      <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
        <h2 className="truncate text-sm font-semibold">
          {title}
        </h2>

        <div className="flex shrink-0 items-center gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() =>
              onExpand?.(title, imageUrl)
            }
            className="tactile-button rounded-md border border-slate-700 px-2 py-1 text-[11px] font-semibold hover:border-blue-500 hover:bg-slate-900"
          >
            Open
          </button>

          <a
            href={imageUrl}
            download={`${safeFileName(title)}.png`}
            className="tactile-button rounded-md border border-slate-700 px-2 py-1 text-center text-[11px] font-semibold hover:border-blue-500 hover:bg-slate-900"
          >
            Download
          </a>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <button
          type="button"
          onClick={() =>
            onExpand?.(title, imageUrl)
          }
          className="h-full w-full cursor-pointer overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          aria-label={`Enlarge ${title} output`}
        >
          <img
            src={imageUrl}
            alt={title}
            className="block h-full w-full max-h-full max-w-full rounded-lg object-cover"
            style={displayCrop ? {
              objectPosition:
                `${coverPosition!.x * 100}% ${coverPosition!.y * 100}%`,
            } : undefined}
          />
        </button>
      </div>
    </section>
  );
}