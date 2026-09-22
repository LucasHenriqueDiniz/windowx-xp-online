"use client";

interface WindowTitleBarTextProps {
  children: React.ReactNode;
}

export default function WindowTitleBarText({ children }: WindowTitleBarTextProps) {
  return <div>{children}</div>;
}
