import {
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type InfoTooltipProps = {
  text: string;
  label: string;
};

export function InfoTooltip({
  text,
  label,
}: InfoTooltipProps) {
  const [open, setOpen] =
    useState(false);
  const [position, setPosition] =
    useState({
      left: 0,
      top: 0,
    });
  const buttonRef =
    useRef<HTMLButtonElement | null>(null);

  function updatePosition() {
    const button =
      buttonRef.current;

    if (!button) {
      return;
    }

    const rect =
      button.getBoundingClientRect();
    const tooltipWidth = 224;
    const estimatedHeight = 112;
    const gutter = 8;

    const left =
      Math.min(
        window.innerWidth -
          tooltipWidth -
          gutter,
        Math.max(
          gutter,
          rect.left +
            rect.width / 2 -
            tooltipWidth / 2
        )
      );

    const preferredTop =
      rect.top -
      estimatedHeight -
      8;
    const top =
      preferredTop >= gutter
        ? preferredTop
        : Math.min(
            window.innerHeight -
              estimatedHeight -
              gutter,
            rect.bottom + 8
          );

    setPosition({ left, top });
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    window.addEventListener(
      "resize",
      updatePosition
    );
    window.addEventListener(
      "scroll",
      updatePosition,
      true
    );

    return () => {
      window.removeEventListener(
        "resize",
        updatePosition
      );
      window.removeEventListener(
        "scroll",
        updatePosition,
        true
      );
    };
  }, [open]);

  return (
    <span className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => {
          updatePosition();
          setOpen((value) => !value);
        }}
        onMouseEnter={() => {
          updatePosition();
          setOpen(true)
        }}
        onMouseLeave={() =>
          setOpen(false)
        }
        onBlur={() =>
          setOpen(false)
        }
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-600 bg-slate-950 text-[11px] font-bold text-slate-300 hover:border-blue-400 hover:text-blue-300"
      >
        ?
      </button>

      {open && createPortal(
        <span
          role="tooltip"
          className="fixed z-100 w-56 rounded-lg border border-slate-600 bg-slate-950 p-2 text-left text-xs leading-relaxed text-slate-200 shadow-xl"
          style={{
            left: position.left,
            top: position.top,
          }}
        >
          {text}
        </span>,
        document.body
      )}
    </span>
  );
}
