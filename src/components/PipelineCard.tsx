type PipelineCardProps = {
  title: string;
  imageUrl: string;
};

export function PipelineCard({
  title,
  imageUrl
}: PipelineCardProps){
  return (
    <section   className="
        rounded-lg
        border
        border-slate-800
        bg-slate-950
        p-2
        "
      >
      <h2 className="mb-2 text-sm font-semibold">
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
