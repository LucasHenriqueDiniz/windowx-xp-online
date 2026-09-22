"use client";

import type { ButtonHTMLAttributes } from "react";

export interface WindowAction extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
}

interface WindowActionsProps {
  controls?: WindowAction[];
}

const defaultControls: WindowAction[] = [
  { label: "Minimize" },
  { label: "Maximize" },
  { label: "Close" },
];

export default function WindowActions({ controls = defaultControls }: WindowActionsProps) {
  return (
    <div className="title-bar-controls">
      {controls.map(({ label, type = "button", ...control }) => (
        <button key={label} type={type} aria-label={label} data-xp-native="button" {...control} />
      ))}
    </div>
  );
}
