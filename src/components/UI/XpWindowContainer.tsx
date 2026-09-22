"use client";

import type { CSSProperties } from "react";
import XpWindowFooter from "./XpWindowFooter";
import XpWindowSubtitle from "./XpWindowSubtitle";
import XpWindowTitleBar from "./XpWindowTitleBar";

interface XpWindowContainerProps {
  title: string;
  icon: string;
  subtitle?: React.ReactNode;
  footerStatus?: string;
  footer?: React.ReactNode;
  active?: boolean;
  children: React.ReactNode;
  className?: string;
  style?: CSSProperties;
  showTitleBarControls?: boolean;
}

export default function XpWindowContainer({
  title,
  icon,
  subtitle,
  footerStatus,
  footer,
  active = true,
  children,
  className = "",
  style,
  showTitleBarControls = true,
}: XpWindowContainerProps) {
  const classes = ["window", className].filter(Boolean).join(" ");

  return (
    <div className={classes} data-xp-native="window" style={style}>
      <XpWindowTitleBar title={title} icon={icon} active={active} showButtons={showTitleBarControls} />
      {subtitle ? <XpWindowSubtitle>{subtitle}</XpWindowSubtitle> : null}
      <div className="window-body">{children}</div>
      {(footerStatus || footer) ? <XpWindowFooter status={footerStatus}>{footer}</XpWindowFooter> : null}
    </div>
  );
}
