"use client";

import XpScrollFrame from "./XpScrollFrame";
import "./XpPrimitives.css";

interface XpWindowContentProps {
  children: React.ReactNode;
  allowScrollY?: boolean;
  allowScrollX?: boolean;
  onCannotScroll?: "hide" | "disable";
}

export default function XpWindowContent({
  children,
  allowScrollY = false,
  allowScrollX = false,
  onCannotScroll = "hide",
}: XpWindowContentProps) {
  const shouldUseScrollFrame = allowScrollY || allowScrollX;

  return (
    <div className="xp-ui-window__content">
      {shouldUseScrollFrame ? (
        <XpScrollFrame allowScrollY={allowScrollY} allowScrollX={allowScrollX} onCannotScroll={onCannotScroll}>
          {children}
        </XpScrollFrame>
      ) : (
        children
      )}
    </div>
  );
}
