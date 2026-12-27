/**
 * @file src/components/panels/CollapsiblePanel.tsx
 * Renders panel content or a collapsed toggle based on panel state.
 *
 * @prop title Panel heading.
 * @prop collapsed Controls whether the panel is collapsed.
 * @prop onToggle Toggles the collapsed state.
 * @prop children Expanded panel content.
 */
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
  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Show ${title}`}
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
          rounded-[12px]
          border
          border-slate-700/80
          bg-slate-900/95
          px-2
          py-2
          xl:py-4
          text-slate-300
          shadow-[0_8px_24px_rgba(2,6,23,0.12)]
          transition-[color,border-color,background-color,box-shadow]
          duration-200
          hover:border-blue-500/50
          hover:bg-slate-800
        "
      >
        <span
          className="
            whitespace-nowrap
            text-xl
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
        rounded-[12px]
        border
        border-slate-700/80
        bg-slate-900/95
        p-3
        shadow-[0_8px_24px_rgba(2,6,23,0.12)]
        central-panel-fade
      "
    >
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <h2 className="min-w-0 text-xl font-bold">{title}</h2>

        <button
          type="button"
          onClick={onToggle}
          aria-label={`Hide ${title}`}
          aria-expanded={true}
          className="
            rounded-lg
            border
            border-slate-700
            px-3
            py-2
            text-slate-300
            hover:bg-slate-800
          "
        >
          Hide
        </button>
      </div>

      <div className="central-panel-fade central-panel-scrollbar min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-visible xl:overflow-y-auto">
        {children}
      </div>
    </section>
  );
}
