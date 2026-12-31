/**
 * @file src/components/layout/SobelExplanationPanel.tsx
 * Displays Sobel calculations for the selected pixel and current learning stage.
 *
 * @prop analysis/selectedPixel/neighborhood Selected analysis and 3x3 neighborhood data.
 * @prop collapsed/onToggle Controls the inspector panel state.
 * @prop stage Current guided-learning stage.
 */
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { OutputSettings } from "../../hooks/useSobelVisualizer";
import { CollapsiblePanel } from "../panels/CollapsiblePanel";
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
  appliedSettings: OutputSettings;
  onToggle: () => void;
  stage:
    "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
};

export function SobelExplanationPanel({
  analysis,
  neighborhood,
  selectedPixel,
  collapsed,
  appliedSettings,
  onToggle,
  stage,
}: SobelExplanationPanelProps) {
  const currentPixelIndex =
    analysis &&
    selectedPixel.x >= 0 &&
    selectedPixel.x < analysis.width &&
    selectedPixel.y >= 0 &&
    selectedPixel.y < analysis.height
      ? selectedPixel.y * analysis.width + selectedPixel.x
      : -1;

  return (
    <div
      className={`relative z-0 isolate flex min-h-0 w-full min-w-0 max-w-full overflow-visible xl:overflow-hidden ${
        collapsed ? "h-14 min-h-14 sm:h-16" : "h-auto"
      } xl:h-full ${
        stage && stage !== "grayscale" && stage !== "threshold"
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
            For each pixel, the Sobel operator uses neighboring brightness
            values to measure horizontal and vertical change.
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
                <div className="text-xs font-semibold text-slate-300">
                  Neighborhood (A)
                </div>

                <NeighborhoodGrid values={neighborhood} />

                <div className="text-xs text-slate-400">3 × 3 grayscale</div>
              </div>
            </div>
          )}

          {analysis && currentPixelIndex >= 0 && (
            <SobelCalculation
              stage={stage}
              neighborhood={neighborhood}
              gx={analysis.pixels.gx[currentPixelIndex]}
              gy={analysis.pixels.gy[currentPixelIndex]}
              magnitude={analysis.pixels.magnitude[currentPixelIndex]}
              direction={analysis.pixels.direction[currentPixelIndex]}
              maxMagnitude={analysis.maxMagnitude}
              appliedSettings={appliedSettings}
            />
          )}
        </div>
      </CollapsiblePanel>
    </div>
  );
}

