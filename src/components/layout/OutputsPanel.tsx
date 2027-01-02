/**
 * @file src/components/layout/OutputsPanel.tsx
 * Renders Sobel output cards and threshold controls for processed images.
 *
 * @prop analysis/processed Analysis data and generated output URLs.
 * @prop settings/setSettings Current threshold configuration and local updater.
 * @prop isLoadingOutputs Displays output loading state.
 * @prop onApply Builds processed images with the supplied settings.
 * @prop stage/originalUrl/displayCrop Guided stage and image presentation values.
 */
import { useState } from "react";
import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { ProcessedImage } from "../../types/image";
import type { OutputSettings } from "../../hooks/useSobelVisualizer";
import { LoadingOverlay } from "../panels/LoadingOverlay";
import { Panel } from "../panels/Panel";
import { PipelineCard } from "../PipelineCard";
import { RangeSlider } from "../RangeSlider";
import { ImageComparisonDialog } from "../ImageComparisonDialog";
import type { DisplayCrop } from "../../utils/canvas";

type OutputsPanelProps = {
  analysis: ImageAnalysis | null;
  processed: ProcessedImage | null;
  settings: OutputSettings;
  setSettings: (settings: OutputSettings) => void;
  isLoadingOutputs: boolean;
  onApply: (settings: OutputSettings) => Promise<void>;
  stage?:
    "grayscale" | "kernels" | "convolution" | "magnitude" | "threshold" | null;
  originalUrl: string;
  displayCrop: DisplayCrop;
};

export function OutputsPanel({
  analysis,
  processed,
  settings,
  setSettings,
  isLoadingOutputs,
  onApply,
  stage,
  originalUrl,
  displayCrop,
}: OutputsPanelProps) {
  const [expanded, setExpanded] = useState<{
    title: string;
    imageUrl: string;
  } | null>(null);

  return (
    <>
      <div className="grid h-280 min-h-0 min-w-0 gap-0.5 sm:h-200 xl:h-full grid-rows-[minmax(0,3.2fr)_minmax(0,0.9fr)]">
        <Panel title="Outputs" highlighted={stage === "threshold"}>
          <LoadingOverlay active={isLoadingOutputs}>
            {processed && (
              <div className="grid h-full min-h-0 grid-cols-1 grid-rows-4 gap-2 sm:grid-cols-2 sm:grid-rows-2 sm:gap-4">
                <PipelineCard
                  title="Left-to-right change (Gx)"
                  titleColor="#93c5fd"
                  imageUrl={processed.sobelXUrl}
                  displayCrop={displayCrop}
                  highlighted={stage === "kernels" || stage === "convolution"}
                  onExpand={(title, imageUrl) => {
                    setExpanded({ title, imageUrl });
                  }}
                />

                <PipelineCard
                  title="Top-to-bottom change (Gy)"
                  titleColor="#d8b4fe"
                  imageUrl={processed.sobelYUrl}
                  displayCrop={displayCrop}
                  highlighted={stage === "kernels" || stage === "convolution"}
                  onExpand={(title, imageUrl) => {
                    setExpanded({ title, imageUrl });
                  }}
                />

                <PipelineCard
                  title="Gradient Direction"
                  imageUrl={processed.directionUrl}
                  displayCrop={displayCrop}
                  highlighted={stage === "magnitude"}
                  onExpand={(title, imageUrl) => {
                    setExpanded({ title, imageUrl });
                  }}
                />

                <PipelineCard
                  title="Magnitude"
                  imageUrl={processed.sobelUrl}
                  displayCrop={displayCrop}
                  highlighted={stage === "magnitude" || stage === "threshold"}
                  onExpand={(title, imageUrl) => {
                    setExpanded({ title, imageUrl });
                  }}
                />
              </div>
            )}
          </LoadingOverlay>
        </Panel>

        <Panel title="Threshold controls" compact>
          {analysis && (
            <div className="space-y-1">
              <div
                data-guided-target="threshold"
                className={`rounded-lg transition-[box-shadow] ${
                  stage === "threshold"
                    ? "ring-2 ring-blue-400/70 ring-offset-2 ring-offset-slate-950"
                    : ""
                }`}
              >
                <RangeSlider
                  min={0}
                  max={Math.ceil(analysis.maxMagnitude)}
                  lowerValue={settings.lowerThreshold}
                  upperValue={settings.upperThreshold}
                  onLowerChange={(lowerThreshold) =>
                    setSettings({
                      ...settings,
                      lowerThreshold,
                    })
                  }
                  onUpperChange={(upperThreshold) =>
                    setSettings({
                      ...settings,
                      upperThreshold,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-2">
                <label className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-800 p-2">
                  <input
                    type="checkbox"
                    checked={settings.discardAboveUpper}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        discardAboveUpper: event.target.checked,
                      })
                    }
                    className="h-5 w-4 shrink-0 accent-blue-500"
                  />

                  <span className="min-w-0">
                    <span className="block text-sm">
                      Set pixels above the upper threshold to black.
                    </span>
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => void onApply(settings)}
                  className="tactile-button rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Apply thresholds
                </button>
              </div>
            </div>
          )}
        </Panel>
      </div>
      {expanded && (
        <div data-guided-target="grayscale">
          <ImageComparisonDialog
            title={expanded.title}
            originalUrl={originalUrl}
            resultUrl={expanded.imageUrl}
            onClose={() => setExpanded(null)}
          />
        </div>
      )}
    </>
  );
}
