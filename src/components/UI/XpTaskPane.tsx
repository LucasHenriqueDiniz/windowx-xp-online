"use client";

import "./XpPrimitives.css";

interface XpTaskPaneProps {
  children: React.ReactNode;
}

export default function XpTaskPane({ children }: XpTaskPaneProps) {
  return <aside className="xp-ui-taskpane">{children}</aside>;
}
