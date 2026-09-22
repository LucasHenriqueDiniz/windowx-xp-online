"use client";

import type { ReactNode } from "react";

interface WindowToolbarProps {
  children: ReactNode;
}

export default function WindowToolbar({ children }: WindowToolbarProps) {
  return <>{children}</>;
}
