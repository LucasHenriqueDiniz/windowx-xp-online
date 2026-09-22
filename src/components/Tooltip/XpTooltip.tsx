"use client";

import { type CSSProperties, type RefObject, useLayoutEffect, useRef, useState } from "react";
import "./XpTooltip.css";

interface XpTooltipProps {
  title: string;
  children: React.ReactNode;
  iconSrc?: string;
  className?: string;
  onClose?: () => void;
  placement?: "top" | "bottom";
  anchorRef?: RefObject<HTMLElement | null>;
}

export default function XpTooltip({
  title,
  children,
  iconSrc = "/assets/icons/error.png",
  className = "",
  onClose,
  placement = "top",
  anchorRef,
}: XpTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [arrowLeft, setArrowLeft] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!anchorRef?.current || !tooltipRef.current) return;

    const updateArrowPosition = () => {
      if (!anchorRef.current || !tooltipRef.current) return;

      const anchorRect = anchorRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const nextArrowLeft = anchorRect.left + anchorRect.width / 2 - tooltipRect.left - 19;
      setArrowLeft(nextArrowLeft);
    };

    updateArrowPosition();
    window.addEventListener("resize", updateArrowPosition);
    window.addEventListener("scroll", updateArrowPosition, true);

    return () => {
      window.removeEventListener("resize", updateArrowPosition);
      window.removeEventListener("scroll", updateArrowPosition, true);
    };
  }, [anchorRef, children, placement, title]);

  return (
    <div
      ref={tooltipRef}
      className={`xp-tooltip ${className}`.trim()}
      data-placement={placement}
      style={
        arrowLeft === null
          ? undefined
          : ({ "--xp-tooltip-arrow-left": `${arrowLeft}px` } as CSSProperties)
      }
    >
      <div className="xp-tooltip__container">
        {onClose && (
          <button
            type="button"
            className="xp-tooltip__close"
            aria-label="Close tooltip"
            onClick={onClose}
          />
        )}

        <div className="xp-tooltip__header">
          <img
            className="xp-tooltip__header-icon"
            src={iconSrc}
            alt=""
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <span className="xp-tooltip__header-text">{title}</span>
        </div>

        <div className="xp-tooltip__body">{children}</div>
      </div>
    </div>
  );
}
