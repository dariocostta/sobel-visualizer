type PanelProps = {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  highlighted?: boolean;
  allowOverflow?: boolean;
};

export function Panel({
  title,
  children,
  action,
  compact = false,
  highlighted = false,
  allowOverflow = false,
}: PanelProps) {
  return (
    <section
      className={`
        flex
        h-full
        min-h-0
        min-w-0
        flex-col
        w-full
        rounded-[12px]
        border
        border-slate-700/80
        bg-slate-900/95
        shadow-[0_8px_24px_rgba(2,6,23,0.12)]
        ${compact ? "p-2" : "p-3"}
        ${highlighted ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950" : ""}
        ${allowOverflow ? "overflow-hidden xl:overflow-visible" : "overflow-hidden"}
      `}
    >
      <div
        className={`${compact ? "mb-3" : "mb-4"} flex shrink-0 items-center justify-between gap-3`}
      >
        <h2 className={`${compact ? "text-lg" : "text-xl"} font-bold`}>
          {title}
        </h2>

        {action}
      </div>

      <div className="h-full min-h-0 flex-1">{children}</div>
    </section>
  );
}
