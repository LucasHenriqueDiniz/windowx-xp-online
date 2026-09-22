"use client";

import { useRef } from "react";
import XpDropButton from "./XpDropButton";
import "./XpPrimitives.css";

interface XpScrollBarProps {
  orientation?: "vertical" | "horizontal";
  thumbSize?: number;
  thumbOffset?: number;
  disabled?: boolean;
  onStepBackward?: () => void;
  onStepForward?: () => void;
  onThumbOffsetChange?: (nextOffset: number, maxOffset: number) => void;
}

export default function XpScrollBar({
  orientation = "vertical",
  thumbSize = 34,
  thumbOffset = 18,
  disabled = false,
  onStepBackward,
  onStepForward,
  onThumbOffsetChange,
}: XpScrollBarProps) {
  const isVertical = orientation === "vertical";
  const trackRef = useRef<HTMLDivElement>(null);

  const getMaxOffset = () => {
    const track = trackRef.current;
    if (!track) {
      return 0;
    }
    const trackLength = isVertical ? track.clientHeight : track.clientWidth;
    return Math.max(0, trackLength - thumbSize);
  };

  const updateOffsetFromClient = (clientPosition: number, pointerOffset: number) => {
    const track = trackRef.current;
    if (!track || disabled || !onThumbOffsetChange) {
      return;
    }

    const rect = track.getBoundingClientRect();
    const trackStart = isVertical ? rect.top : rect.left;
    const maxOffset = getMaxOffset();
    const rawOffset = clientPosition - trackStart - pointerOffset;
    const nextOffset = Math.max(0, Math.min(maxOffset, rawOffset));
    onThumbOffsetChange(nextOffset, maxOffset);
  };

  const handleThumbPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }

    event.preventDefault();
    const pointerOffset = isVertical ? event.nativeEvent.offsetY : event.nativeEvent.offsetX;

    const handleMove = (moveEvent: PointerEvent) => {
      updateOffsetFromClient(isVertical ? moveEvent.clientY : moveEvent.clientX, pointerOffset);
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !onThumbOffsetChange) {
      return;
    }

    if ((event.target as HTMLElement).closest(".xp-ui-scrollbar__thumb")) {
      return;
    }

    updateOffsetFromClient(isVertical ? event.clientY : event.clientX, thumbSize / 2);
  };

  return (
    <div className={`xp-ui-scrollbar xp-ui-scrollbar--${orientation}${disabled ? " is-disabled" : ""}`}>
      <div className="xp-ui-scrollbar__button">
        <XpDropButton direction={isVertical ? "up" : "left"} disabled={disabled} onClick={onStepBackward} />
      </div>
      <div ref={trackRef} className="xp-ui-scrollbar__track" onPointerDown={handleTrackPointerDown}>
        <div
          className="xp-ui-scrollbar__thumb"
          onPointerDown={handleThumbPointerDown}
          style={
            isVertical
              ? { height: `${thumbSize}px`, top: `${thumbOffset}px` }
              : { width: `${thumbSize}px`, left: `${thumbOffset}px` }
          }
        />
      </div>
      <div className="xp-ui-scrollbar__button">
        <XpDropButton direction={isVertical ? "down" : "right"} disabled={disabled} onClick={onStepForward} />
      </div>
    </div>
  );
}
