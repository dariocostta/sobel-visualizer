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
  stage: "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
};

export function SobelExplanationPanel({
  analysis,
  neighborhood,
  selectedPixel,
  collapsed,
  onToggle,
  stage,
}: SobelExplanationPanelProps) {
  const currentPixel =
    analysis?.pixels[
      selectedPixel.y
    ]?.[
      selectedPixel.x
    ];

  return (
    <div className={`flex h-155 min-h-0 min-w-0 overflow-y-hidden sm:h-175 xl:h-full ${stage && stage !== "grayscale" && stage !== "threshold" ? "rounded-xl ring-2 ring-blue-400/70 ring-inset" : ""}`}>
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

          {neighborhood.length > 0 && (
            <div className="flex flex-row flex-wrap items-start justify-around gap-4">
              <div
                id="grayscale-neighborhood"
                className={`flex flex-col items-center gap-2 rounded-lg ${
                  stage === "grayscale"
                    ? "ring-2 ring-cyan-400"
                    : stage === "convolution"
                      ? "ring-2 ring-blue-400"
                      : ""
                }`}
              >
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
              stage={stage}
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