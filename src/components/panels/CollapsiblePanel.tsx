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
        onClick={onToggle}
        className="
          flex
          items-center
          justify-center
          rounded-xl
          border
          border-slate-800
          bg-slate-900
          px-2
          min-w-12"
      >
        <span
          className="
            text-sm
            font-bold
            [writing-mode:vertical-rl]
            rotate-180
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
      flex-col
      w-full
      rounded-xl
      border
      border-slate-800
      bg-slate-900
      p-3
      "
    >
      <div className="mb-4 flex items-center justify-between shrink-0">
        <h2 className="items-center text-xl font-bold">
          {title}
        </h2>

        <button
          onClick={onToggle}
          className="
            rounded
            border
            border-slate-700
            px-2
          "
        >
          ←
        </button>
      </div>
      <div className="flex-1">
        {children}
      </div>
    </section>
  );
}
