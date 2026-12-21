import type { ImageAnalysis } from "../../types/imageAnalysis";
import type { ProcessedImage } from "../../types/image";
import type { OutputSettings } from "../../hooks/useSobelVisualizer";
import { LoadingOverlay } from "../panels/LoadingOverlay";
import { Panel } from "../panels/Panel";
import { PipelineCard } from "../PipelineCard";
import { RangeSlider } from "../RangeSlider";

type OutputsPanelProps = {
  analysis: ImageAnalysis | null;
  processed: ProcessedImage | null;
  settings: OutputSettings;
  setSettings: (settings: OutputSettings) => void;
  isLoadingOutputs: boolean;
  onApply: (settings: OutputSettings) => Promise<void>;
};

export function OutputsPanel({
  analysis,
  processed,
  settings,
  setSettings,
  isLoadingOutputs,
  onApply,
}: OutputsPanelProps) {
  return (
    <div className="grid h-full min-h-0 min-w-0 grid-rows-[minmax(0,5fr)_minmax(0,2fr)] gap-0.5">
      <Panel title="Outputs">
        <LoadingOverlay active={isLoadingOutputs}>
          {processed && (
            <div className="grid h-full min-h-0 grid-cols-2 grid-rows-2 gap-4">
              <PipelineCard
                title="Sobel X"
                imageUrl={processed.sobelXUrl}
              />

              <PipelineCard
                title="Sobel Y"
                imageUrl={processed.sobelYUrl}
              />

              <PipelineCard
                title="Gradient Direction"
                imageUrl={processed.directionUrl}
              />

              <PipelineCard
                title="Edge Magnitude"
                imageUrl={processed.sobelUrl}
              />
            </div>
          )}
        </LoadingOverlay>
      </Panel>

      <Panel title="Magnitude Controls">
        {analysis && (
          <div className="space-y-3">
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

            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <label className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-800 p-2">
                <input
                  type="checkbox"
                  checked={settings.discardAboveUpper}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      discardAboveUpper:
                        event.target.checked,
                    })
                  }
                  className="h-4 w-4 shrink-0 accent-blue-500"
                />

                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    Discard very strong values
                  </span>

                  <span className="block text-xs text-slate-400">
                    Set pixels above the upper threshold to black.
                  </span>
                </span>
              </label>

              <button
                type="button"
                onClick={() =>
                  void onApply(settings)
                }
                className="tactile-button rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}