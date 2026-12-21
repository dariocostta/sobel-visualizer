type PanelProps = {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
};

export function Panel({
  title,
  children,
  action,
}: PanelProps) {
  return (
    <section
      className="
        flex
        h-full
        min-h-0
        min-w-0
        flex-col
        w-full
        rounded-xl
        border
        border-slate-800
        bg-slate-900
        p-3
        overflow-hidden
      "
    >
      <div className="mb-4 flex shrink-0 items-center justify-between">
        <h2 className="text-xl font-bold">
          {title}
        </h2>

        {action}
      </div>

      <div className="h-full min-h-0 flex-1">
        {children}
      </div>
    </section>
  );
}
