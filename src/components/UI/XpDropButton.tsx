"use client";

import { useState } from "react";
import "./XpPrimitives.css";

function XpChevron() {
  return (
    <svg
      width="9"
      height="6"
      viewBox="0 0 9 6"
      xmlns="http://www.w3.org/2000/svg"
      className="xp-ui-drop-button__chevron"
      aria-hidden="true"
    >
      <polyline
        points="0,0 4.5,5 9,0"
        fill="none"
        stroke="#3C5784"
        strokeWidth="1.2"
        strokeLinejoin="miter"
        strokeLinecap="square"
      />
    </svg>
  );
}

interface XpDropButtonProps {
  pressed?: boolean;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  direction?: "up" | "down" | "left" | "right";
}

export default function XpDropButton({
  pressed: externalPressed = false,
  onClick,
  className = "",
  disabled = false,
  direction = "down",
}: XpDropButtonProps) {
  const [pressed, setPressed] = useState(false);
  const active = externalPressed || pressed;
  const rotation = {
    up: "rotate(180deg)",
    down: "rotate(0deg)",
    left: "rotate(90deg)",
    right: "rotate(-90deg)",
  }[direction];

  return (
    <button
      type="button"
      disabled={disabled}
      className={`xp-ui-drop-button${active ? " is-pressed" : ""}${disabled ? " is-disabled" : ""} ${className}`.trim()}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onClick={onClick}
      aria-label="Open dropdown"
    >
      <span className="xp-ui-drop-button__icon" style={{ transform: rotation }}>
        <XpChevron />
      </span>
    </button>
  );
}
