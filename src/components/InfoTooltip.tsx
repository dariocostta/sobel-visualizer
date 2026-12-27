/**
 * @file src/components/InfoTooltip.tsx
 * Renders an accessible, viewport-aware tooltip for supporting information.
 *
 * @prop text Tooltip content.
 * @prop label Accessible label for the tooltip button.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

type InfoTooltipProps = {
  text: ReactNode;
  label: string;
};

export function InfoTooltip({ text, label }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    left: 0,
    top: 0,
  });
  const tooltipId = useId();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLSpanElement | null>(null);

  function updatePosition() {
    const button = buttonRef.current;

    if (!button) {
      return;
    }

    const rect = button.getBoundingClientRect();
    const tooltipWidth = 224;
    const tooltipHeight = tooltipRef.current?.getBoundingClientRect().height ?? 128;
    const gutter = 8;

    const left = Math.min(
      window.innerWidth - tooltipWidth - gutter,
      Math.max(gutter, rect.left + rect.width / 2 - tooltipWidth / 2),
    );

    const preferredTop = rect.top - tooltipHeight - 12;
    const top =
      preferredTop >= gutter
        ? preferredTop
        : Math.min(
            window.innerHeight - tooltipHeight - gutter,
            rect.bottom + 12,
          );

    setPosition({ left, top });
  }

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (
        target instanceof Node &&
        !buttonRef.current?.contains(target) &&
        !tooltipRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  return (
    <span className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-controls={tooltipId}
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            updatePosition();
          }
          setOpen((value) => !value);
        }}
        onBlur={() => setOpen(false)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-600 bg-slate-800 text-[11px] font-bold text-slate-300 transition-[border-color,color,background-color] duration-150 hover:border-blue-400 hover:bg-slate-900 hover:text-blue-300"
      >
      {"?"}
      </button>

      {open &&
        createPortal(
          <span
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="info-tooltip-enter fixed z-100 w-56 rounded-[10px] border border-slate-600/90 bg-slate-950/98 p-3 text-left text-sm leading-relaxed text-slate-200 shadow-[0_14px_36px_rgba(2,6,23,0.48)] backdrop-blur-md"
            style={{
              left: position.left,
              top: position.top,
            }}
          >
            {text}
          </span>,
          document.body,
        )}
    </span>
  );
}
