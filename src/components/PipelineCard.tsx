type PipelineCardProps = {
  title: string;
  imageUrl: string;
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
}: PipelineCardProps) {
  function openImage() {
    window.open(
      imageUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col rounded-lg border border-slate-800 bg-slate-950 p-2">
      <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
        <h2 className="truncate text-sm font-semibold">
          {title}
        </h2>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={openImage}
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

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="block max-h-full max-w-full rounded-lg object-contain"
        />
      </div>
    </section>
  );
}