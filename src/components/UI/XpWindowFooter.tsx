"use client";

import XpText from "./XpText";
import "./XpPrimitives.css";

interface XpWindowFooterProps {
  status?: string;
  children?: React.ReactNode;
}

export default function XpWindowFooter({ status, children }: XpWindowFooterProps) {
  return (
    <div className="xp-ui-window__footer">
      <XpText variant="caption">{status}</XpText>
      {children}
    </div>
  );
}
