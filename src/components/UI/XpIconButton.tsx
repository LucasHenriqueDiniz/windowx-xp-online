"use client";

import Image from "next/image";
import "./XpPrimitives.css";

type XpIconButtonVariant = "toolbar" | "address-dropdown" | "go";

interface XpIconButtonProps {
  icon?: string;
  iconNode?: React.ReactNode;
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: XpIconButtonVariant;
  showDropdown?: boolean;
}

export default function XpIconButton({
  icon,
  iconNode,
  label,
  onClick,
  disabled = false,
  variant = "toolbar",
  showDropdown = false,
}: XpIconButtonProps) {
  return (
    <button
      type="button"
      className={`xp-ui-icon-button xp-ui-icon-button--${variant}${disabled ? " is-disabled" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      {iconNode ? iconNode : null}
      {!iconNode && icon ? (
        <Image src={icon} alt="" width={variant === "toolbar" ? 20 : 14} height={variant === "toolbar" ? 20 : 14} />
      ) : null}
      {label ? <span>{label}</span> : null}
      {showDropdown ? <span className="xp-ui-icon-button__dropdown">▾</span> : null}
    </button>
  );
}
