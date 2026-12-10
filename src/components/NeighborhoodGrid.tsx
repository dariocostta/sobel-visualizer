type NeighborhoodGridProps = {
  values: number[][];
};

export function NeighborhoodGrid({
  values,
}: NeighborhoodGridProps) {
  return (
    <div className="inline-grid grid-cols-3 gap-1">

      {values.map((row, rowIndex) =>
        row.map((value, columnIndex) => {

          const isCenter =
            rowIndex === 1 &&
            columnIndex === 1;

          return (
            <div
              key={`${rowIndex}-${columnIndex}`}
              className={`
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded
                border
                text-sm
                font-medium

                ${
                  isCenter
                    ? "border-yellow-400 bg-slate-700"
                    : "border-slate-700 bg-slate-800"
                }
              `}
            >
              {value}
            </div>
          );
        })
      )}

    </div>
  );
}