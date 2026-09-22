"use client";
import XpTooltip from "../Tooltip/XpTooltip";

interface PasswordTooltipProps {
  onClose?: () => void;
}

export default function PasswordTooltip({ onClose }: PasswordTooltipProps) {
  return (
    <XpTooltip title="Don't know what this is?" onClose={onClose}>
        <p>
          This is the name shown next to your cursor for other people using this desktop.
        </p>
        <p>
          Type the name you want others to see while you move around the system.
        </p>
    </XpTooltip>
  );
}
