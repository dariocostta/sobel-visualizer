import { useState } from "react";
import defaultImage from "../assets/default.jpg";
import { useSobelVisualizer } from "../hooks/useSobelVisualizer";
import { getNeighborhood } from "../utils/imageAnalysis";
import { OriginalImagePanel } from "../components/layout/OriginalImagePanel";
import { SobelExplanationPanel } from "../components/layout/SobelExplanationPanel";
import { OutputsPanel } from "../components/layout/OutputsPanel";
import { GuidedLearning } from "../components/GuidedLearning";

export function HomePage() {
  const visualizer = useSobelVisualizer(defaultImage);

  const [isInspectorCollapsed, setIsInspectorCollapsed] = useState(true);
  const [guidedStep, setGuidedStep] = useState<number | null>(null);
  const [isGrayscaleComparisonOpen, setIsGrayscaleComparisonOpen] =
    useState(false);

  const stage =
    guidedStep === 0
      ? "grayscale"
      : guidedStep === 1
        ? "kernels"
        : guidedStep === 2
          ? "convolution"
          : guidedStep === 3
            ? "magnitude"
            : guidedStep === 4
              ? "threshold"
              : null;

  const neighborhood = visualizer.analysis
    ? getNeighborhood(
        visualizer.analysis,
        visualizer.selectedPixel.x,
        visualizer.selectedPixel.y,
      )
    : [];

  return (
    <main className="mx-auto p-2 sm:p-3 min-[1281px]:flex min-[1281px]:h-screen min-[1281px]:flex-col min-[1281px]:overflow-hidden">
      {visualizer.error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-500/40 bg-red-950 px-4 py-3 text-sm text-red-200 min-[1281px]:shrink-0"
        >
          {visualizer.error}
        </div>
      )}

      <div
        className={`grid min-h-0 grid-cols-1 gap-3 overflow-x-hidden overflow-y-visible transition-[grid-template-columns] duration-300 ease-in-out xl:h-[calc(100vh-1rem)] xl:overflow-hidden xl:overflow-y-hidden min-[1281px]:h-auto min-[1281px]:min-h-0 min-[1281px]:flex-1 ${
          isInspectorCollapsed
            ? "xl:grid-cols-[minmax(0,8fr)_minmax(0,1fr)_minmax(0,15fr)]"
            : "xl:grid-cols-[minmax(0,8fr)_minmax(0,6fr)_minmax(0,10fr)]"
        }`}
      >
        <OriginalImagePanel
          analysis={visualizer.analysis}
          originalUrl={visualizer.originalUrl}
          selectedPixel={visualizer.selectedPixel}
          isLoading={visualizer.isLoadingImage}
          cropAvailable={visualizer.cropAvailable}
          cropAxis={visualizer.cropAxis}
          cropPosition={visualizer.cropPosition}
          displayCrop={visualizer.displayCrop}
          onSelect={visualizer.setSelectedPixel}
          onCropPositionChange={visualizer.changeCropPosition}
          onUpload={visualizer.loadUploadedFile}
          grayscaleUrl={visualizer.processed?.grayUrl}
          highlightGrayscale={stage === "grayscale"}
          showGrayscaleComparison={isGrayscaleComparisonOpen}
          onCloseGrayscaleComparison={() => setIsGrayscaleComparisonOpen(false)}
          guidedActive={guidedStep !== null}
          onToggleGuidedLearning={() => {
            if (guidedStep !== null) {
              setGuidedStep(null);
              setIsGrayscaleComparisonOpen(false);
            } else {
              setIsInspectorCollapsed(false);
              setGuidedStep(0);
              setIsGrayscaleComparisonOpen(true);
            }
          }}
        />

        <SobelExplanationPanel
          analysis={visualizer.analysis}
          neighborhood={neighborhood}
          selectedPixel={visualizer.selectedPixel}
          collapsed={isInspectorCollapsed}
          onToggle={() => setIsInspectorCollapsed((value) => !value)}
          stage={stage}
        />

        <OutputsPanel
          analysis={visualizer.analysis}
          originalUrl={visualizer.originalUrl}
          processed={visualizer.processed}
          displayCrop={visualizer.displayCrop}
          settings={visualizer.settings}
          setSettings={visualizer.setSettings}
          isLoadingOutputs={visualizer.isBuildingOutputs}
          onApply={visualizer.applySettings}
          stage={stage}
        />
      </div>

      {guidedStep !== null && (
        <GuidedLearning
          step={guidedStep}
          onStepChange={(step) => {
            setIsInspectorCollapsed(false);
            setGuidedStep(step);
            setIsGrayscaleComparisonOpen(step === 0);
          }}
          onClose={() => {
            setGuidedStep(null);
            setIsGrayscaleComparisonOpen(false);
          }}
        />
      )}
    </main>
  );
}
