"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";

interface XpSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: Array<{ value: string; label: string; disabled?: boolean }>;
  children?: ReactNode;
}

export default function XpSelect({ options = [], children, className = "", ...props }: XpSelectProps) {
  return (
    <select className={className} data-xp-native="select" {...props}>
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
      {children}
    </select>
  );
}
