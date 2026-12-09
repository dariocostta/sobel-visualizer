type PanelProps = {
  title: string;
  children: React.ReactNode;
};

export function Panel({
  title,
  children,
}: PanelProps) {
  return (
    <section
      className="
        rounded-xl
        border
        border-slate-800
        bg-slate-900
        p-4
      "
    >
      <h2 className="mb-4 text-xl font-bold">
        {title}
      </h2>

      {children}
    </section>
  );
}