"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface XpButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  primary?: boolean;
  pressed?: boolean;
}

export default function XpButton({
  children,
  className = "",
  primary = false,
  pressed = false,
  type = "button",
  ...props
}: XpButtonProps) {
  const flags = [pressed ? "active" : "", primary ? "focused" : "", className].filter(Boolean).join(" ");

  return (
    <button type={type} className={flags} data-xp-native="button" {...props}>
      {children}
    </button>
  );
}
