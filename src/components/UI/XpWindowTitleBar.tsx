"use client";

import Image from "next/image";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface XpWindowTitleBarControl extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
}

interface XpWindowTitleBarProps {
  title: string;
  icon: string;
  active?: boolean;
  showButtons?: boolean;
  controls?: XpWindowTitleBarControl[];
  children?: ReactNode;
}

export default function XpWindowTitleBar({
  title,
  icon,
  active = true,
  showButtons = true,
  controls,
  children,
}: XpWindowTitleBarProps) {
  const resolvedControls = controls ?? [
    { label: "Minimize" },
    { label: "Maximize" },
    { label: "Close" },
  ];

  return (
    <div className="title-bar" data-xp-native="title-bar" style={active ? undefined : { opacity: 0.8 }}>
      <div className="title-bar-text" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Image src={icon} alt="" width={16} height={16} />
        <div>{title}</div>
      </div>
      {showButtons ? (
        <div className="title-bar-controls">
          {resolvedControls.map(({ label, type = "button", ...control }) => (
            <button key={label} aria-label={label} type={type} data-xp-native="button" {...control} />
          ))}
        </div>
      ) : children}
    </div>
  );
}
