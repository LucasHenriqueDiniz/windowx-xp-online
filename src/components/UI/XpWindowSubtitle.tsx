"use client";

import XpText from "./XpText";
import "./XpPrimitives.css";

interface XpWindowSubtitleProps {
  children: React.ReactNode;
}

export default function XpWindowSubtitle({ children }: XpWindowSubtitleProps) {
  return (
    <div className="xp-ui-window__subtitle">
      <XpText variant="caption">{children}</XpText>
    </div>
  );
}
