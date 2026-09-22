"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

interface XpCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: ReactNode;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  wrapperClassName?: string;
}

export default function XpCheckbox({
  id,
  label,
  checked = false,
  disabled = false,
  onChange,
  wrapperClassName = "",
  className = "",
  ...props
}: XpCheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const wrapperClasses = ["field-row", wrapperClassName].filter(Boolean).join(" ");

  return (
    <div className={wrapperClasses}>
      <input
        id={inputId}
        type="checkbox"
        data-xp-native="checkbox"
        checked={checked}
        disabled={disabled}
        className={className}
        onChange={(event) => onChange(event.target.checked)}
        {...props}
      />
      <label htmlFor={inputId} data-xp-native="checkbox-label">{label}</label>
    </div>
  );
}
