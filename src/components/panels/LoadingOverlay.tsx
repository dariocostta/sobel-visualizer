type LoadingOverlayProps = {
  active: boolean;
  children: React.ReactNode;
};

export function LoadingOverlay({
  active,
  children,
}: LoadingOverlayProps) {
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
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="
              animate-pulse
              rounded-lg
              border
              border-slate-700
              bg-slate-900/90
              px-4
              py-2
              font-semibold
            "
          >
            Processing...
          </div>
        </div>
      )}
    </div>
  );
}
