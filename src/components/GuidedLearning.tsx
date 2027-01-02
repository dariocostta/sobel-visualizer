/**
 * @file src/components/GuidedLearning.tsx
 * Displays a guided, step-by-step Sobel learning overlay and stage controls.
 *
 * @prop step Current lesson step.
 * @prop onStepChange Moves to a selected lesson step.
 * @prop onClose Closes guided learning.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MathExpression } from "./MathExpression";

type GuidedLearningProps = {
  step: number;
  onStepChange: (step: number) => void;
  onClose: () => void;
};

const steps: {
  title: string;
  text: string;
  formula?: string;
  formulaNote?: string;
  hint?: string;
  anchor: string;
}[] = [
  {
    title: "Convert the image to grayscale",
    text: "The first step is converting each pixel to grayscale. Sobel measures brightness changes, so the red, green, and blue channels are combined into one intensity value.",
    formula: String.raw`\text{gray} = \frac{\textcolor{#f87171}{R} + \textcolor{#4ade80}{G} + \textcolor{#60a5fa}{B}}{3}`,
    hint: "Drag the comparison divider to see the color image become grayscale.",
    anchor: "grayscale",
  },
  {
    title: "Sobel kernels",
    text: "Two 3 × 3 kernels compare brightness across a pixel in perpendicular directions. Their opposite weights reveal edges.",
    formula: String.raw`\begin{aligned} K_x &= \begin{bmatrix} -1 & 0 & 1 \\ -2 & 0 & 2 \\ -1 & 0 & 1 \end{bmatrix} \qquad \\ K_y &= \begin{bmatrix} -1 & -2 & -1 \\ 0 & 0 & 0 \\ 1 & 2 & 1 \end{bmatrix} \end{aligned}`,
    hint: "Compare the negative and positive columns in Kx with the rows in Ky.",
    anchor: "kernels",
  },
  {
    title: "Convolution",
    text: "Multiply each of the nine neighbors by its kernel weight, then add the results. Kx gives Gx and Ky gives Gy.",
    formula: String.raw`\begin{aligned} G_x &= \sum (A \odot K_x) \\ G_y &= \sum (A \odot K_y) \end{aligned}`,
    formulaNote: "⊙ means multiply matching cells.",
    hint: "Select another pixel and watch the neighborhood and sums change.",
    anchor: "convolution",
  },
  {
    title: "Magnitude and direction",
    text: "Gx and Gy give the edge strength and direction. The arrow points from dark to bright, across the edge.",
    formula: String.raw`\begin{aligned} M &= \sqrt{G_x^2 + G_y^2} \\ \theta &= \operatorname{atan2}(G_y, G_x) \end{aligned}`,
    hint: "Pick a roofline and compare the arrow with the edge.",
    anchor: "magnitude",
  },
  {
    title: "Thresholding",
    text: "Raw magnitudes are mapped to visible values from 0 to 255.",
    formula: String.raw`\text{display} = \frac{\text{value} - \text{lower}}{\text{upper} - \text{lower}} \times 255`,
    formulaNote:
      "At or below lower: black. At or above upper (capped at the image maximum): white, or black if that option is checked.",
    hint: "Adjust the thresholds and press Apply to see the output change.",
    anchor: "threshold",
  },
] as const;

type CalloutPosition = {
  left: number;
  top: number;
  width: number;
};

export function GuidedLearning({
  step,
  onStepChange,
  onClose,
}: GuidedLearningProps) {
  const [position, setPosition] = useState<CalloutPosition | null>(null);
  const calloutRef = useRef<HTMLElement | null>(null);

  const current = steps[step];

  function changeStep(nextStep: number) {
    onStepChange(nextStep);
  }

  useLayoutEffect(() => {
    let observedTarget: HTMLElement | null = null;

    function updatePosition() {
      const target = document.querySelector<HTMLElement>(
        `[data-guided-target="${current.anchor}"]`,
      );
      const calloutRect = calloutRef.current?.getBoundingClientRect();

      if (!target || !calloutRect) {
        if (observedTarget) {
          resizeObserver.disconnect();
          observedTarget = null;
        }
        setPosition({
          left: 12,
          top: 12,
          width: Math.min(320, window.innerWidth - 24),
        });
        return;
      }

      const width = Math.min(320, window.innerWidth - 24);

      if (target !== observedTarget) {
        observedTarget = target;
        resizeObserver.disconnect();
        resizeObserver.observe(target);
        if (calloutRef.current) {
          resizeObserver.observe(calloutRef.current);
        }

        target.scrollIntoView({ block: "center", behavior: "smooth" });
      }

      const rect = target.getBoundingClientRect();
      const overlapArea = (left: number, top: number) => {
        const overlapWidth = Math.max(
          0,
          Math.min(left + width, rect.right) - Math.max(left, rect.left),
        );
        const overlapHeight = Math.max(
          0,
          Math.min(top + calloutRect.height, rect.bottom) -
            Math.max(top, rect.top),
        );
        return overlapWidth * overlapHeight;
      };

      const maxTop = Math.max(12, window.innerHeight - calloutRect.height - 12);
      const maxLeft = Math.max(12, window.innerWidth - calloutRect.width - 12);

      let left = 12 + window.innerWidth / 2 - calloutRect.width / 2;
      const topOptions = [
        600,
        500,
        300,
        200,
        12,
        window.innerHeight - calloutRect.height - 300,
        window.innerHeight - calloutRect.height - 200,
        window.innerHeight - calloutRect.height - 12,
      ];
      const top = topOptions.reduce((best, candidate) =>
        overlapArea(left, candidate) < overlapArea(left, best)
          ? candidate
          : best,
      );

      const leftOptions = [
        650,
        500,
        300,
        200,
        12,
        window.innerWidth - width - 500,
        window.innerWidth - width - 400,
        window.innerWidth - width - 300,
        window.innerWidth - width - 200,
        window.innerWidth - width - 100,
        window.innerWidth - width - 12,
      ];
      left = leftOptions.reduce((best, candidate) =>
        overlapArea(candidate, top) < overlapArea(best, top) ? candidate : best,
      );

      setPosition({
        left: left < maxLeft ? left : maxLeft,
        top: top < maxTop ? top : maxTop,
        width,
      });
    }

    const resizeObserver = new ResizeObserver(updatePosition);
    const mutationObserver = new MutationObserver(updatePosition);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    updatePosition();

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [current.anchor]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }

      if (
        event.target instanceof HTMLElement &&
        event.target.closest(
          "button, input, select, textarea, [contenteditable=true]",
        )
      ) {
        return;
      }

      if (event.key === "ArrowLeft" && step > 0) {
        onStepChange(step - 1);
      }

      if (event.key === "ArrowRight" && step < steps.length - 1) {
        onStepChange(step + 1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onStepChange, step]);

  return (
    <aside
      ref={calloutRef}
      role="region"
      aria-label="Guided Sobel walkthrough"
      aria-live="polite"
      className="fixed z-90 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-[12px] border border-blue-500/50 bg-slate-950/95 p-3 shadow-[0_18px_44px_rgba(2,6,23,0.48)] backdrop-blur-md transition-[top,left] duration-200 sm:p-4"
      style={{
        left: position?.left ?? 12,
        top: position?.top ?? 12,
        width: position?.width ?? "min(320px, calc(100vw - 1.5rem))",
        visibility: position ? "visible" : "hidden",
      }}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
            Guided learning · {step + 1}/{steps.length}
          </span>
          <h2 className="mt-0.5 text-sm font-bold text-white">
            {current.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 transition-[border-color,background-color,color] duration-150 hover:border-slate-600 hover:bg-slate-800"
          aria-label="Close guided learning"
        >
          Close
        </button>
      </div>

      <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
        {current.text}
      </p>

      {current.formula && (
        <div className="mt-2 rounded-md border border-cyan-500/20 bg-cyan-950/30 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-cyan-100 sm:text-xs">
          <MathExpression expression={current.formula} displayMode />
        </div>
      )}

      {current.formulaNote && (
        <p className="mt-1 text-[11px] leading-relaxed text-slate-300 sm:text-xs">
          {current.formulaNote}
        </p>
      )}

      {current.hint && (
        <p className="mt-2 text-[11px] leading-relaxed text-amber-200 sm:text-xs">
          <span className="font-semibold">Try it:</span> {current.hint}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => changeStep(step - 1)}
          className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-[border-color,background-color,color] duration-150 hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <div className="flex gap-1" aria-label="Walkthrough progress">
          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => changeStep(index)}
              aria-label={`Step ${index + 1}: ${item.title}`}
              aria-current={index === step ? "step" : undefined}
              className={`h-1.5 rounded-full transition-all ${
                index === step ? "w-5 bg-blue-500" : "w-1.5 bg-slate-700"
              }`}
            />
          ))}
        </div>

        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => changeStep(step + 1)}
            className="tactile-button rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.18)] hover:bg-blue-500"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="tactile-button rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(5,150,105,0.16)] hover:bg-emerald-500"
          >
            Finish
          </button>
        )}
      </div>
    </aside>
  );
}
