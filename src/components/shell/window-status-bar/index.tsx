"use client";

import type { ReactNode } from "react";

interface WindowStatusBarProps {
  children: ReactNode;
}

export default function WindowStatusBar({ children }: WindowStatusBarProps) {
  return <>{children}</>;
}
