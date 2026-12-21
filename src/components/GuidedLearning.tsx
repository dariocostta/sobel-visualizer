type GuidedLearningProps = {
  step: number;
  onStepChange: (step: number) => void;
  onClose: () => void;
};

const steps = [
  {
    title: "Grayscale conversion",
    text: "Sobel compares brightness, so RGB values are converted to one grayscale intensity.",
  },
  {
    title: "Sobel kernels",
    text: "Two 3 x 3 kernels measure brightness change horizontally and vertically.",
  },
  {
    title: "Convolution",
    text: "The neighborhood is multiplied by each kernel and the nine products are added.",
  },
  {
    title: "Magnitude",
    text: "Gx and Gy are combined with the Pythagorean formula to measure edge strength.",
  },
  {
    title: "Thresholding",
    text: "Threshold controls preserve strong edges and turn low or unwanted strengths to black.",
  },
] as const;

export function GuidedLearning({
  step,
  onStepChange,
  onClose,
}: GuidedLearningProps) {
  const current =
    steps[step];

  return (
    <aside
      role="region"
      aria-label="Guided Sobel walkthrough"
      className="fixed bottom-3 left-1/2 z-70 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 rounded-xl border border-blue-500/50 bg-slate-950/95 p-3 shadow-2xl backdrop-blur sm:p-4"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
          Guided learning {step + 1}/{steps.length}
        </span>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          aria-label="Close guided learning"
        >
          Close
        </button>
      </div>

      <h2 className="text-base font-bold text-white">
        {current.title}
      </h2>

      <p className="mt-1 text-sm leading-relaxed text-slate-300">
        {current.text}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() =>
            onStepChange(step - 1)
          }
          className="tactile-button rounded-md border border-slate-700 px-3 py-1.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <div
          className="flex gap-1"
          aria-label="Walkthrough progress"
        >
          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() =>
                onStepChange(index)
              }
              aria-label={`Step ${index + 1}: ${item.title}`}
              aria-current={
                index === step
                  ? "step"
                  : undefined
              }
              className={`h-2 rounded-full transition-all ${
                index === step
                  ? "w-7 bg-blue-500"
                  : "w-2 bg-slate-700"
              }`}
            />
          ))}
        </div>

        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={() =>
              onStepChange(step + 1)
            }
            className="tactile-button rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="tactile-button rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white"
          >
            Finish
          </button>
        )}
      </div>
    </aside>
  );
}
