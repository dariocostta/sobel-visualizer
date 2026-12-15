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
        flex-col
        w-full
        rounded-xl
        border
        border-slate-800
        bg-slate-900
        p-3
      "
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          {title}
        </h2>

        {action}
      </div>

      {children}
    </section>
  );
}
