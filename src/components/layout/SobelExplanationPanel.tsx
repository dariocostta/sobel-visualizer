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
    <div
      className={`relative z-0 isolate flex min-h-0 w-full min-w-0 max-w-full overflow-visible xl:overflow-hidden ${
        collapsed
          ? "h-14 min-h-14 sm:h-16"
          : "h-auto"
      } xl:h-full ${
        stage &&
        stage !== "grayscale" &&
        stage !== "threshold"
          ? "rounded-xl ring-2 ring-blue-400/70 ring-inset"
          : ""
      }`}
    >
      <CollapsiblePanel
        title="Sobel Explained"
        collapsed={collapsed}
        onToggle={onToggle}
      >
        <div className="space-y-2 sm:space-y-4">
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            For each pixel, the Sobel
            operator uses neighboring
            brightness values to measure
            horizontal and vertical change.
          </p>

          {neighborhood.length > 0 && (
            <div className="flex flex-col items-center justify-center gap-4 min-[700px]:flex-row min-[700px]:flex-wrap min-[700px]:justify-around min-[700px]:items-start min-[1280px]:flex-col min-[1280px]:items-center min-[1280px]:justify-center min-[1480px]:flex-row min-[1480px]:flex-wrap min-[1480px]:justify-around min-[1480px]:items-start">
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