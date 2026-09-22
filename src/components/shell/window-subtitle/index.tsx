"use client";

import type { ReactNode } from "react";
import XpText from "@/components/UI/XpText";

interface WindowSubtitleProps {
  children: ReactNode;
}

export default function WindowSubtitle({ children }: WindowSubtitleProps) {
  return (
    <div className="xp-ui-window__subtitle">
      <XpText variant="caption">{children}</XpText>
    </div>
  );
}
