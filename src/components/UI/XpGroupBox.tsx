"use client";

import type { FieldsetHTMLAttributes, ReactNode } from "react";

interface XpGroupBoxProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  title: string;
  children: ReactNode;
}

export default function XpGroupBox({ title, children, className = "", ...props }: XpGroupBoxProps) {
  return (
    <fieldset className={className} data-xp-native="groupbox" {...props}>
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}
