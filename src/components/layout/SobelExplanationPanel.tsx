import type { ImageAnalysis } from "../../types/imageAnalysis";
import { CollapsiblePanel } from "../panels/CollapsiblePanel";
import { GradientDirection } from "../GradientDirection";
import { NeighborhoodGrid } from "../NeighborhoodGrid";
import { SobelCalculation } from "../SobelCalculation";

type SobelExplanationPanelProps = {
  analysis: ImageAnalysis | null;
  neighborhood: number[][];
  selectedPixel: {
    x: number;
    y: number;
  };
  collapsed: boolean;
  onToggle: () => void;
};

export function SobelExplanationPanel({
  analysis,
  neighborhood,
  selectedPixel,
  collapsed,
  onToggle,
}: SobelExplanationPanelProps) {
  const currentPixel =
    analysis?.pixels[
      selectedPixel.y
    ]?.[
      selectedPixel.x
    ];

  return (
    <div className="flex min-w-0">
      <CollapsiblePanel
        title="Sobel Explained"
        collapsed={collapsed}
        onToggle={onToggle}
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-400">
            For each pixel, the Sobel
            operator compares neighboring
            brightness values to measure
            horizontal and vertical change.
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-blue-500/20 bg-blue-950/20 p-3 text-sm">
              <strong className="text-blue-300">
                Gx:
              </strong>{" "}
              Horizontal edge strength
            </div>

            <div className="rounded-lg border border-purple-500/20 bg-purple-950/20 p-3 text-sm">
              <strong className="text-purple-300">
                Gy:
              </strong>{" "}
              Vertical edge strength
            </div>
          </div>

          {neighborhood.length > 0 && (
            <div className="flex flex-row flex-wrap items-start justify-around gap-4">
              <div className="flex flex-col items-center gap-2">
                <div className="text-xs text-slate-400">
                  3 × 3 grayscale neighborhood
                </div>

                <NeighborhoodGrid
                  values={neighborhood}
                />
              </div>

              {currentPixel &&
                analysis && (
                  <GradientDirection
                    direction={
                      currentPixel.direction
                    }
                    magnitude={
                      currentPixel.magnitude
                    }
                    maxMagnitude={
                      analysis.maxMagnitude
                    }
                  />
                )}
            </div>
          )}

          {currentPixel && (
            <SobelCalculation
              neighborhood={
                neighborhood
              }
              gx={
                currentPixel.gx
              }
              gy={
                currentPixel.gy
              }
              magnitude={
                currentPixel.magnitude
              }
              direction={
                currentPixel.direction
              }
            />
          )}
        </div>
      </CollapsiblePanel>
    </div>
  );
}