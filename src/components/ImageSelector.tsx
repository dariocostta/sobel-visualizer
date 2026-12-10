import { useState } from "react";

type ImageSelectorProps = {
  imageUrl: string;

  imageWidth: number;
  imageHeight: number;

  selectedX: number;
  selectedY: number;

  onSelect: (
  x: number,
  y: number
) => void;
};

export function ImageSelector({
  imageUrl,
  imageWidth,
  imageHeight,
  selectedX,
  selectedY,
  onSelect
}: ImageSelectorProps) {
  const [isDragging, setIsDragging] = useState(false);

  const left =
    (selectedX / imageWidth) * 100;

  const top =
    (selectedY / imageHeight) * 100;


  function updateSelection(
    event: React.MouseEvent<HTMLDivElement>
  ) {
    const rect =
      event.currentTarget.getBoundingClientRect();

    const relativeX =
      event.clientX - rect.left;

    const relativeY =
      event.clientY - rect.top;

    const x = Math.floor(
      (relativeX / rect.width) *
      imageWidth
    );

    const y = Math.floor(
      (relativeY / rect.height) *
      imageHeight
    );

    onSelect(
      Math.max(
        0,
        Math.min(imageWidth - 1, x)
      ),
      Math.max(
        0,
        Math.min(imageHeight - 1, y)
      )
    );
  }

  return (
    <div
        className="relative cursor-crosshair"
        onMouseDown={(event) => {
          setIsDragging(true);
          updateSelection(event);
        }}
        onMouseMove={(event) => {
          if (!isDragging) {
            return;
          }

          updateSelection(event);
        }}
        onMouseUp={() => {
          setIsDragging(false);
        }}
        onMouseLeave={() => {
          setIsDragging(false);
        }}
    >

      <img
        src={imageUrl}
        alt="Original"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        className="w-full rounded-lg select-none"
      />

      <div
        className="
          absolute
          pointer-events-none
          -translate-x-1/2
          -translate-y-1/2
        "
        style={{
          left: `${left}%`,
          top: `${top}%`,
        }}
      >
        <div className="relative w-6 h-6">

          <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-yellow-400" />

          <div className="absolute top-1/2 left-0 w-full h-0.5 -translate-y-1/2 bg-yellow-400" />

          <div className="absolute inset-0 rounded-full border border-yellow-400" />

        </div>
      </div>

    </div>
  );
}
