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
      <h2 className="mb-4 text-xl font-bold">
        {title}
      </h2>

      {children}
    </section>
  );
}