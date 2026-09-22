"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

interface XpRadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: ReactNode;
  disabled?: boolean;
  name: string;
  onChange: () => void;
  wrapperClassName?: string;
}

export default function XpRadio({
  id,
  label,
  checked = false,
  disabled = false,
  name,
  onChange,
  wrapperClassName = "",
  className = "",
  ...props
}: XpRadioProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const wrapperClasses = ["field-row", wrapperClassName].filter(Boolean).join(" ");

  return (
    <div className={wrapperClasses}>
      <input
        id={inputId}
        type="radio"
        name={name}
        data-xp-native="radio"
        checked={checked}
        disabled={disabled}
        className={className}
        onChange={onChange}
        {...props}
      />
      <label htmlFor={inputId} data-xp-native="radio-label">{label}</label>
    </div>
  );
}
