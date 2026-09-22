"use client";

import { useDesktop } from "@/context/DesktopContext";
import { useEffect, useMemo, useRef, useState } from "react";

interface DesktopContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
}

type SubMenuId = "view" | "arrange" | null;

const menuContainerClassName =
  "absolute z-50 min-w-[188px] border border-black bg-[#f2f0f2] py-[2px] text-[11px] shadow-[2px_2px_4px_rgba(0,0,0,0.35)]";
const menuItemClassName =
  "relative flex h-[24px] w-full items-center justify-between px-[28px] text-left text-black";
const highlightedMenuItemClassName = "bg-[#2f71cd] text-white";

function MenuItem({
  children,
  active = false,
  onClick,
  hasArrow = false,
  onMouseEnter,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  hasArrow?: boolean;
  onMouseEnter?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`${menuItemClassName} ${active ? highlightedMenuItemClassName : "hover:bg-[#2f71cd] hover:text-white"}`}
    >
      <span>{children}</span>
      {hasArrow && <span className="text-[10px]">▶</span>}
    </button>
  );
}

export default function DesktopContextMenu({ x, y, onClose }: DesktopContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [openSubMenu, setOpenSubMenu] = useState<SubMenuId>(null);
  const { setIconSize, iconSize, setIconArrangement, iconArrangement, openProgram } = useDesktop();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const menuStyle = useMemo(
    () => ({
      left: x,
      top: y,
      transform: `translate(${x + 188 > window.innerWidth ? "-100%" : "0"}, ${y + 132 > window.innerHeight ? "-100%" : "0"})`,
    }),
    [x, y],
  );

  const subMenuBaseStyle = useMemo(
    () => ({
      top: 0,
      left: "100%",
    }),
    [],
  );

  return (
    <div ref={menuRef} className={menuContainerClassName} style={menuStyle} onMouseLeave={() => setOpenSubMenu(null)}>
      <div className="relative">
        <MenuItem active={openSubMenu === "view"} hasArrow onMouseEnter={() => setOpenSubMenu("view")}>
          View
        </MenuItem>
        {openSubMenu === "view" && (
          <div className={`${menuContainerClassName} min-w-[170px]`} style={{ ...subMenuBaseStyle, top: 0 }}>
            <MenuItem active={iconSize === "large"} onClick={() => { setIconSize("large"); onClose(); }}>
              Large Icons
            </MenuItem>
            <MenuItem active={iconSize === "medium"} onClick={() => { setIconSize("medium"); onClose(); }}>
              Medium Icons
            </MenuItem>
            <MenuItem active={iconSize === "small"} onClick={() => { setIconSize("small"); onClose(); }}>
              Small Icons
            </MenuItem>
          </div>
        )}
      </div>

      <div className="relative">
        <MenuItem active={openSubMenu === "arrange"} hasArrow onMouseEnter={() => setOpenSubMenu("arrange")}>
          Arrange Icons By
        </MenuItem>
        {openSubMenu === "arrange" && (
          <div className={`${menuContainerClassName} min-w-[176px]`} style={{ ...subMenuBaseStyle, top: 24 }}>
            <MenuItem active={iconArrangement === "auto"} onClick={() => { setIconArrangement("auto"); onClose(); }}>
              Auto Arrange
            </MenuItem>
            <MenuItem active={iconArrangement === "normal"} onClick={() => { setIconArrangement("normal"); onClose(); }}>
              Align to Grid
            </MenuItem>
          </div>
        )}
      </div>

      <div className="my-[2px] border-t border-[#aca899]" />

      <MenuItem onClick={onClose}>Refresh</MenuItem>

      <div className="my-[2px] border-t border-[#aca899]" />

      <MenuItem
        onClick={() => {
          openProgram("display-properties");
          onClose();
        }}
      >
        Properties
      </MenuItem>
    </div>
  );
}
