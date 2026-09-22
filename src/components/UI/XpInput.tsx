"use client";

import type {
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

interface XpFieldRowProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

interface XpInputProps extends InputHTMLAttributes<HTMLInputElement> {
  multiline?: false;
}

interface XpTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  multiline: true;
}

type Props = XpInputProps | XpTextareaProps;

export function XpFieldRow({ children, className = "", ...props }: XpFieldRowProps) {
  const classes = ["field-row", className].filter(Boolean).join(" ");

  return (
    <div className={classes} data-xp-native="field-row" {...props}>
      {children}
    </div>
  );
}

export function XpFieldRowStacked({ children, className = "", ...props }: XpFieldRowProps) {
  const classes = ["field-row-stacked", className].filter(Boolean).join(" ");

  return (
    <div className={classes} data-xp-native="field-row-stacked" {...props}>
      {children}
    </div>
  );
}

export default function XpInput(props: Props) {
  if (props.multiline) {
    const { multiline, className = "", ...rest } = props;
    void multiline;
    return <textarea className={className} data-xp-native="textarea" {...rest} />;
  }

  const { multiline, className = "", type = "text", ...rest } = props;
  void multiline;
  return <input className={className} type={type} data-xp-native="input" {...rest} />;
}
