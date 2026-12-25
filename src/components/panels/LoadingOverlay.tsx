type LoadingOverlayProps = {
  active: boolean;
  children: React.ReactNode;
};

export function LoadingOverlay({ active, children }: LoadingOverlayProps) {
  return (
    <div className="relative h-full min-h-0">
      <div
        className={
          active
            ? "h-full min-h-0 blur-sm opacity-40 pointer-events-none"
            : "h-full min-h-0"
        }
      >
        {children}
      </div>

      {active && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          role="status"
          aria-live="polite"
        >
          <div
            className="
              animate-pulse
              rounded-[10px]
              border
              border-slate-600
              bg-slate-900/95
              px-4
              py-2
              font-semibold
              shadow-[0_10px_28px_rgba(2,6,23,0.36)]
            "
          >
            Processing...
          </div>
        </div>
      )}
    </div>
  );
}
