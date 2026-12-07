type PipelineCardProps = {
  title:string;
  imageUrl:string;
};

export function PipelineCard({
  title,
  imageUrl,
}: PipelineCardProps) {
  return (
    <section   className="
    rounded-xl
    border
    border-slate-800
    bg-slate-900
    p-4
    shadow-lg
  ">
      <h2 className="mb-4 text-xl font-bold">
        {title}
      </h2>

      <img
        src={imageUrl}
        alt={title}
        className="w-full rounded-lg"
      />
    </section>
  );
}