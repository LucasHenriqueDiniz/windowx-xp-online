"use client";

import type { ReactNode } from "react";

interface WindowFooterProps {
  children?: ReactNode;
}

export default function WindowFooter({ children }: WindowFooterProps) {
  return <div className="xp-ui-window__footer">{children}</div>;
}
