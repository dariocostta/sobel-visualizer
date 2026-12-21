import { useState } from "react";
import defaultImage from "../assets/default.jpg";
import { useSobelVisualizer } from "../hooks/useSobelVisualizer";
import { getNeighborhood } from "../utils/imageAnalysis";
import { OriginalImagePanel } from "../components/layout/OriginalImagePanel";
import { SobelExplanationPanel } from "../components/layout/SobelExplanationPanel";
import { OutputsPanel } from "../components/layout/OutputsPanel";

export function HomePage() {
  const visualizer =
    useSobelVisualizer(defaultImage);

  const [isInspectorCollapsed, setIsInspectorCollapsed] =
    useState(false);

  const neighborhood =
    visualizer.analysis
      ? getNeighborhood(
          visualizer.analysis,
          visualizer.selectedPixel.x,
          visualizer.selectedPixel.y
        )
      : [];

  return (
    <main className="mx-auto p-2">
      {visualizer.error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-500/40 bg-red-950 px-4 py-3 text-sm text-red-200"
        >
          {visualizer.error}
        </div>
      )}

      <div
        className={`grid h-[calc(100vh-1rem)] gap-3 overflow-hidden transition-[grid-template-columns] duration-300 ease-in-out ${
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
          onSelect={visualizer.setSelectedPixel}
          onCropPositionChange={visualizer.changeCropPosition}
          onCropPositionCommit={visualizer.commitCropPosition}
          onUpload={visualizer.loadUploadedFile}
        />

        <SobelExplanationPanel
          analysis={visualizer.analysis}
          neighborhood={neighborhood}
          selectedPixel={visualizer.selectedPixel}
          collapsed={isInspectorCollapsed}
          onToggle={() =>
            setIsInspectorCollapsed((value) => !value)
          }
        />

        <OutputsPanel
          analysis={visualizer.analysis}
          processed={visualizer.processed}
          settings={visualizer.settings}
          setSettings={visualizer.setSettings}
          isLoadingOutputs={visualizer.isBuildingOutputs}
          onApply={visualizer.applySettings}
        />
      </div>
    </main>
  );
}