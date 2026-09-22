"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

interface XpStatusBarProps {
  icon?: string;
  text?: string;
  panels?: Array<{
    content?: React.ReactNode;
    width?: number;
  }>;
  className?: string;
}

export default function XpStatusBar({ icon, text, panels = [], className = "" }: XpStatusBarProps) {
  const classes = ["status-bar", className].filter(Boolean).join(" ");

  return (
    <div className={classes} data-xp-native="status-bar">
      <div className="status-bar-field" data-xp-native="status-bar-field" style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 140 }}>
        {icon ? <Image src={icon} alt="" width={16} height={16} /> : null}
        <span>{text}</span>
      </div>
      {panels.map((panel, index) => (
        <div
          key={`panel-${index}`}
          className="status-bar-field"
          data-xp-native="status-bar-field"
          style={panel.width ? ({ width: `${panel.width}px`, flex: `0 0 ${panel.width}px` } as CSSProperties) : undefined}
        >
          {panel.content}
        </div>
      ))}
    </div>
  );
}
