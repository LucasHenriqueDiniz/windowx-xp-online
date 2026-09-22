"use client";

import { useDesktop } from "@/context/DesktopContext";
import { getProgramDefinition } from "@/data/program-library";
import { useEffect, useMemo, useRef, useState } from "react";
import type { WindowPosition } from "@/types";
import ProgramManager from "../Window/ProgramManager";
import DesktopContextMenu from "./DesktopContextMenu";

const doRectsIntersect = (rect1: DOMRect, rect2: { x: number; y: number; width: number; height: number }) => {
  return !(
    rect2.x > rect1.x + rect1.width ||
    rect2.x + rect2.width < rect1.x ||
    rect2.y > rect1.y + rect1.height ||
    rect2.y + rect2.height < rect1.y
  );
};

interface DesktopProps {
  className?: string;
}

interface DragState {
  id: string;
  offset: WindowPosition;
}

export default function Desktop({ className = "" }: DesktopProps) {
  const { desktopState, iconSize, iconArrangement, openProgram, moveIcon, wallpaper, wallpaperPosition, backgroundColor } = useDesktop();
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false });
  const [selectedIcons, setSelectedIcons] = useState<Set<string>>(new Set());
  const [selectionBox, setSelectionBox] = useState<{ x: number; y: number; width: number; height: number; visible: boolean } | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dragPreview, setDragPreview] = useState<Record<string, WindowPosition>>({});
  const desktopRef = useRef<HTMLDivElement>(null);
  const startDragPoint = useRef<{ x: number; y: number } | null>(null);
  const iconRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const iconsById = useMemo(
    () =>
      Object.fromEntries(
        desktopState.icons.map((icon) => [
          icon.id,
          {
            ...icon,
            meta: getProgramDefinition(icon.id),
          },
        ]),
      ),
    [desktopState.icons],
  );

  const backgroundStyle = useMemo(() => {
    if (!wallpaper) {
      return {
        backgroundColor,
      };
    }

    if (wallpaperPosition === "tile") {
      return {
        backgroundColor,
        backgroundImage: `url(${wallpaper})`,
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
        backgroundPosition: "0 0",
      };
    }

    if (wallpaperPosition === "center") {
      return {
        backgroundColor,
        backgroundImage: `url(${wallpaper})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "auto",
        backgroundPosition: "center center",
      };
    }

    return {
      backgroundColor,
      backgroundImage: `url(${wallpaper})`,
      backgroundRepeat: "no-repeat",
      backgroundSize: "cover",
      backgroundPosition: "center center",
    };
  }, [backgroundColor, wallpaper, wallpaperPosition]);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button === 2) {
      return;
    }

    const targetIsIcon = (event.target as HTMLElement).closest(".desktop-icon-container");
    if (targetIsIcon) {
      const iconId = targetIsIcon.getAttribute("data-icon-id");
      if (!iconId) {
        return;
      }

      if (!event.ctrlKey && !event.shiftKey && !selectedIcons.has(iconId)) {
        setSelectedIcons(new Set([iconId]));
      }

      if (iconArrangement === "auto") {
        return;
      }

      const iconPosition = iconsById[iconId]?.position;
      if (iconPosition) {
        setDragState({
          id: iconId,
          offset: {
            x: event.clientX - iconPosition.x,
            y: event.clientY - iconPosition.y,
          },
        });
      }
      return;
    }

    event.preventDefault();
    if (!event.ctrlKey && !event.shiftKey) {
      setSelectedIcons(new Set());
    }

    startDragPoint.current = { x: event.clientX, y: event.clientY };
    setSelectionBox({
      x: event.clientX,
      y: event.clientY,
      width: 0,
      height: 0,
      visible: true,
    });
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (dragState) {
      setDragPreview((current) => ({
        ...current,
        [dragState.id]: {
          x: event.clientX - dragState.offset.x,
          y: event.clientY - dragState.offset.y,
        },
      }));
      return;
    }

    if (!startDragPoint.current) {
      return;
    }

    const currentX = event.clientX;
    const currentY = event.clientY;
    const startX = startDragPoint.current.x;
    const startY = startDragPoint.current.y;

    const nextSelectionBox = {
      x: Math.min(startX, currentX),
      y: Math.min(startY, currentY),
      width: Math.abs(currentX - startX),
      height: Math.abs(currentY - startY),
      visible: true,
    };
    setSelectionBox(nextSelectionBox);

    const nextSelectedIcons = new Set(event.ctrlKey ? selectedIcons : []);
    Object.keys(iconRefs.current).forEach((iconId) => {
      const iconRef = iconRefs.current[iconId];
      if (!iconRef) {
        return;
      }

      const iconRect = iconRef.getBoundingClientRect();
      if (doRectsIntersect(iconRect, nextSelectionBox)) {
        nextSelectedIcons.add(iconId);
      }
    });
    setSelectedIcons(nextSelectedIcons);
  };

  const handleMouseUp = () => {
    if (dragState) {
      const nextPosition = dragPreview[dragState.id];
      if (nextPosition) {
        moveIcon(dragState.id, nextPosition);
      }
      setDragPreview({});
      setDragState(null);
    }

    startDragPoint.current = null;
    setSelectionBox(null);
  };

  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      if (contextMenu.visible) {
        setContextMenu((previous) => ({ ...previous, visible: false }));
      }

      const targetIsIcon = (event.target as HTMLElement).closest(".desktop-icon-container");
      if (!targetIsIcon && desktopRef.current?.contains(event.target as Node)) {
        setSelectedIcons(new Set());
      }
    };

    window.addEventListener("mousedown", handleGlobalClick);
    return () => window.removeEventListener("mousedown", handleGlobalClick);
  }, [contextMenu.visible]);

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    const targetIsIcon = (event.target as HTMLElement).closest(".desktop-icon-container");
    if (targetIsIcon) {
      return;
    }

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      visible: true,
    });
  };

  return (
    <div
      ref={desktopRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={backgroundStyle}
      onContextMenu={handleContextMenu}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="absolute inset-0">
        {desktopState.icons.map((iconState) => {
          const icon = iconsById[iconState.id]?.meta ?? getProgramDefinition(iconState.id);
          const position = dragPreview[iconState.id] ?? iconState.position;

          return (
            <DesktopIcon
              key={icon.id}
              icon={icon}
              position={position}
              size={iconSize}
              isSelected={selectedIcons.has(icon.id)}
              onClick={(event) => {
                event.stopPropagation();
                const nextSelectedIcons = new Set(event.ctrlKey ? selectedIcons : []);
                if (selectedIcons.has(icon.id) && event.ctrlKey) {
                  nextSelectedIcons.delete(icon.id);
                } else {
                  nextSelectedIcons.add(icon.id);
                }
                setSelectedIcons(nextSelectedIcons);
              }}
              onDoubleClick={() => openProgram(icon.id, { iconId: icon.id })}
              setRef={(element) => {
                iconRefs.current[icon.id] = element;
              }}
            />
          );
        })}
      </div>

      <ProgramManager />

      {contextMenu.visible && <DesktopContextMenu x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu((prev) => ({ ...prev, visible: false }))} />}

      {selectionBox?.visible && (
        <div
          className="absolute border border-dotted border-white"
          style={{
            left: selectionBox.x,
            top: selectionBox.y,
            width: selectionBox.width,
            height: selectionBox.height,
            backgroundColor: "rgba(49, 106, 197, 0.3)",
            zIndex: 100,
          }}
        />
      )}
    </div>
  );
}

interface DesktopIconProps {
  icon: ReturnType<typeof getProgramDefinition>;
  position: WindowPosition;
  size: "small" | "medium" | "large";
  isSelected: boolean;
  onClick: (event: React.MouseEvent) => void;
  onDoubleClick: () => void;
  setRef: (el: HTMLDivElement | null) => void;
}

function DesktopIcon({ icon, position, size, isSelected, onClick, onDoubleClick, setRef }: DesktopIconProps) {
  const iconPixelSizes = {
    small: 28,
    medium: 32,
    large: 40,
  } as const;

  const labelWidths = {
    small: 74,
    medium: 76,
    large: 86,
  } as const;

  return (
    <div
      ref={setRef}
      data-icon-id={icon.id}
      className="desktop-icon-container absolute flex cursor-default flex-col items-center"
      style={{
        left: position.x,
        top: position.y,
        width: `${labelWidths[size]}px`,
        userSelect: "none",
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <div
        className="mb-[5px] bg-center bg-no-repeat"
        style={{
          width: `${iconPixelSizes[size]}px`,
          height: `${iconPixelSizes[size]}px`,
          backgroundImage: `url(${icon.icon48 ?? icon.desktopIcon ?? icon.icon32 ?? icon.icon})`,
          backgroundSize: "contain",
        }}
      />
      <div
        className="px-[3px] py-[1px] text-center leading-tight text-white"
        style={{
          maxWidth: `${labelWidths[size]}px`,
          backgroundColor: isSelected ? "#3169c5" : "transparent",
          boxShadow: isSelected ? "0 0 0 1px rgba(255,255,255,0.25) inset" : "none",
          textShadow: "0 1px 1px rgba(0, 0, 0, 0.85)",
          fontSize: size === "small" ? "10px" : "11px",
        }}
      >
        {icon.name}
      </div>
    </div>
  );
}
