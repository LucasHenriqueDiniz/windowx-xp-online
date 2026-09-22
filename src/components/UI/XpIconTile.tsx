"use client";

import Image from "next/image";
import "./XpPrimitives.css";

interface XpIconTileProps {
  icon: string;
  label: string;
  size?: number;
  selected?: boolean;
  onClick?: () => void;
}

export default function XpIconTile({
  icon,
  label,
  size = 32,
  selected = false,
  onClick,
}: XpIconTileProps) {
  return (
    <button
      type="button"
      className={`xp-ui-icon-tile${selected ? " is-selected" : ""}`}
      onClick={onClick}
    >
      <span className="xp-ui-icon-tile__art">
        <Image src={icon} alt="" width={size} height={size} />
      </span>
      <span className="xp-ui-icon-tile__label">{label}</span>
    </button>
  );
}
