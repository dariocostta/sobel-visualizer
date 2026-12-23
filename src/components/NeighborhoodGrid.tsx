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

          const gray = Math.max(
            0,
            Math.min(255, value)
          );

          const textColor =
            gray > 140
              ? "#000000"
              : "#ffffff";

          return (
            <div
              key={`${rowIndex}-${columnIndex}`}
              className={`
                flex
                h-8
                w-8
                sm:h-12
                sm:w-12
                items-center
                justify-center
                rounded
                border
                text-sm
                font-medium
                transition-[background]
                duration-300
                ease-in-out
                ${isCenter
                  ? "border-yellow-400"
                  : "border-slate-700"}
              `}
              style={{
                backgroundColor: `rgb(${gray}, ${gray}, ${gray})`,
                color: textColor,
              }}
            >
              {value}
            </div>
          );
        })
      )}

    </div>
  );
}