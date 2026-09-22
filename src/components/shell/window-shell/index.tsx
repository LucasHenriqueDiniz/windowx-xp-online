"use client";

import type { CSSProperties, ReactNode } from "react";
import WindowFooter from "../window-footer";
import WindowStatusBar from "../window-status-bar";
import WindowSubtitle from "../window-subtitle";
import WindowTitleBar from "../window-title-bar";
import WindowToolbar from "../window-toolbar";

interface WindowShellProps {
  title: string;
  icon: string;
  active?: boolean;
  children: ReactNode;
  subtitle?: ReactNode;
  toolbar?: ReactNode;
  addressBar?: ReactNode;
  footer?: ReactNode;
  statusBar?: ReactNode;
  className?: string;
  style?: CSSProperties;
  showTitleBarControls?: boolean;
}

export default function WindowShell({
  title,
  icon,
  active = true,
  children,
  subtitle,
  toolbar,
  addressBar,
  footer,
  statusBar,
  className,
  style,
  showTitleBarControls = true,
}: WindowShellProps) {
  return (
    <div
      className={["window", className].filter(Boolean).join(" ")}
      data-xp-native="window"
      style={style}
    >
      <WindowTitleBar title={title} icon={icon} active={active} showButtons={showTitleBarControls} />
      {subtitle ? <WindowSubtitle>{subtitle}</WindowSubtitle> : null}
      {toolbar ? <WindowToolbar>{toolbar}</WindowToolbar> : null}
      {addressBar ? addressBar : null}
      <div className="window-body">{children}</div>
      {statusBar ? <WindowStatusBar>{statusBar}</WindowStatusBar> : null}
      {footer ? <WindowFooter>{footer}</WindowFooter> : null}
    </div>
  );
}
