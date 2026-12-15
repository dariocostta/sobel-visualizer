type PixelInspectorProps = {
  x: number;
  y: number;
  gray: number;
  r: number;
  g: number;
  b: number;
};

export function PixelInspector({
  x,
  y,
  gray,
  r,
  g,
  b,
}: PixelInspectorProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-slate-700 bg-slate-950 p-2">
          <p className="text-xs text-slate-400">
            Position (x, y)
          </p>
          <p className="mt-1 text-lg font-bold">
                      <span className="text-blue-400">
           {x}
          </span>

          <span className="text-slate-600">
              ,{" "}
          </span>

          <span className="text-purple-400">
            {y}
          </span>
          </p>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-950 p-2">
          <p className="text-xs text-slate-400">
            Grayscale
          </p>
          <p className="mt-1 text-lg font-bold">
            {gray.toFixed(0)}
          </p>
        </div>


      <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
        <p className="mb-2 text-xs text-slate-400">
          Selected Color
        </p>

        <div className="flex items-center gap-3">
          <div
            className="h-12 w-12 rounded border border-slate-600"
            style={{
              backgroundColor: `rgb(${r}, ${g}, ${b})`,
            }}
          />

          <div className="text-sm">
            <div className="text-red-400">
              R: {r}
            </div>

            <div className="text-green-400">
              G: {g}
            </div>

            <div className="text-blue-400">
              B: {b}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
        <p className="mb-2 text-xs text-slate-400">
          RGB → Grayscale
        </p>

        <div className="space-y-1 text-sm">
          <div>
            Gray = (R + G + B) / 3
          </div>

          <div className="font-mono text-slate-300">
            ({r} + {g} + {b}) / 3
          </div>

          <div className="font-bold text-cyan-400">
            = {gray.toFixed(0)}
          </div>
        </div>
          <div
            className="h-12 w-12 rounded border border-slate-600"
            style={{
              backgroundColor: `rgb(${gray}, ${gray}, ${gray})`,
            }}
          />
      </div>
      </div>
    </div>
  );
}
