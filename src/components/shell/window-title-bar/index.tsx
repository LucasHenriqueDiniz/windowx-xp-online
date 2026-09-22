"use client";

import type { ReactNode } from "react";
import WindowActions, { type WindowAction } from "../window-actions";
import WindowTitleBarIcon from "../window-title-bar-icon";
import WindowTitleBarText from "../window-title-bar-text";

interface WindowTitleBarProps {
  title: string;
  icon: string;
  active?: boolean;
  showButtons?: boolean;
  controls?: WindowAction[];
  children?: ReactNode;
}

export default function WindowTitleBar({
  title,
  icon,
  active = true,
  showButtons = true,
  controls,
  children,
}: WindowTitleBarProps) {
  return (
    <div className="title-bar" data-xp-native="title-bar" style={active ? undefined : { opacity: 0.8 }}>
      <div className="title-bar-text" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <WindowTitleBarIcon src={icon} />
        <WindowTitleBarText>{title}</WindowTitleBarText>
      </div>
      {showButtons ? <WindowActions controls={controls} /> : children}
    </div>
  );
}
