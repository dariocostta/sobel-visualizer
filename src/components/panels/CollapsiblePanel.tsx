import { useEffect, useState } from "react";

type CollapsiblePanelProps = {
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
};

export function CollapsiblePanel({
  title,
  collapsed,
  onToggle,
  children,
}: CollapsiblePanelProps) {
  const [showContent, setShowContent] =
    useState(false);

  useEffect(() => {
    if (collapsed) {
      const resetTimer =
        window.setTimeout(() => {
          setShowContent(false);
        }, 0);

      return () =>
        window.clearTimeout(resetTimer);
    }

    const resetTimer =
      window.setTimeout(() => {
        setShowContent(false);
      }, 0);

    const revealTimer =
      window.setTimeout(() => {
        setShowContent(true);
      }, 300);

    return () => {
      window.clearTimeout(resetTimer);
      window.clearTimeout(revealTimer);
    };
  }, [collapsed]);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Expand ${title}`}
        aria-expanded={false}
        className="
          flex
          central-panel-fade
          h-full
          min-h-14
          xl:min-h-32
          w-full
          flex-1
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          border
          border-slate-800
          bg-slate-900
          px-2
          py-2
          xl:py-4
          text-slate-300
          transition-colors
          duration-300
          hover:border-blue-500/50
          hover:bg-slate-800
        "
      >
        <span
          className="
            whitespace-nowrap
            text-sm
            font-bold
            xl:[writing-mode:vertical-rl]
            xl:rotate-180
          "
        >
          {title}
        </span>
      </button>
    );
  }

  return (
    <section
      className="
        flex
        h-full
        min-h-0
        min-w-0
        w-full
        flex-1
        flex-col
        overflow-visible
        xl:overflow-hidden
        rounded-xl
        border
        border-slate-800
        bg-slate-900
        p-3
        central-panel-fade
      "
    >
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <h2 className="min-w-0 text-xl font-bold">
          {title}
        </h2>

        <button
          type="button"
          onClick={onToggle}
          aria-label={`Collapse ${title}`}
          aria-expanded={true}
          className="
            rounded-lg
            border
            border-slate-700
            px-3
            py-1
            text-slate-300
            hover:bg-slate-800
          "
        >
          ←
        </button>
      </div>

      <div className="central-panel-fade min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-visible xl:overflow-y-auto">
        {showContent ? children : null}
      </div>
    </section>
  );
}
