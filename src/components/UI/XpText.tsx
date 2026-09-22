"use client";

import "./XpPrimitives.css";

type XpTextVariant = "display" | "heading" | "subheading" | "body" | "caption" | "window-title";

interface XpTextProps {
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3";
  variant?: XpTextVariant;
  className?: string;
  children: React.ReactNode;
}

export default function XpText({
  as: Component = "p",
  variant = "body",
  className = "",
  children,
}: XpTextProps) {
  return <Component className={`xp-ui-text xp-ui-text--${variant} ${className}`.trim()}>{children}</Component>;
}
