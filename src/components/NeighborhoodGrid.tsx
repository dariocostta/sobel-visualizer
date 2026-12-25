type NeighborhoodGridProps = {
  values: number[][];
};

export function NeighborhoodGrid({ values }: NeighborhoodGridProps) {
  return (
    <div className="inline-grid grid-cols-3 gap-1">
      {values.map((row, rowIndex) =>
        row.map((value, columnIndex) => {
          const isCenter = rowIndex === 1 && columnIndex === 1;

          const gray = Math.max(0, Math.min(255, value));

          const textColor = gray >= 118 ? "#000000" : "#ffffff";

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
                rounded-md
                border
                text-sm
                font-mono
                text-[11px]
                sm:text-sm
                font-medium
                tabular-nums
                shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]
                transition-[background-color,border-color,box-shadow,transform]
                duration-200
                ease-in-out
                ${isCenter ? "border-yellow-400 shadow-[0_0_0_2px_rgba(250,204,21,0.16),0_3px_10px_rgba(2,6,23,0.32)]" : "border-slate-700"}
              `}
              style={{
                backgroundColor: `rgb(${gray}, ${gray}, ${gray})`,
                color: textColor,
              }}
            >
              {value}
            </div>
          );
        }),
      )}
    </div>
  );
}

