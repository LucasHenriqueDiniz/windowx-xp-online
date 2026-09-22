"use client";

import { useMemo } from "react";
import XpSystemTray from "./XpSystemTray";
import "./XpPrimitives.css";

interface XpTaskbarItem {
  id: string;
  label: string;
  icon: string;
  active?: boolean;
}

interface XpTaskbarProps {
  items: XpTaskbarItem[];
  time?: string;
  startLabel?: string;
}

export default function XpTaskbar({ items, time = "9:24 PM", startLabel = "start" }: XpTaskbarProps) {
  const trayIcons = useMemo(() => ["/assets/icons/volume.png", "/assets/icons/ethernet.png", "/assets/icons/firewall.png"], []);

  return (
    <div className="xp-ui-taskbar">
      <div className="xp-ui-taskbar__left">
        <button type="button" className="xp-ui-taskbar__start">
          <img src="/assets/taskbar/start.png" alt={startLabel} />
        </button>
        <div className="xp-ui-taskbar__items">
          {items.map((item) => (
            <button key={item.id} type="button" className={`xp-ui-taskbar__item${item.active ? " is-active" : ""}`}>
              <img src={item.icon} alt="" width={16} height={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="xp-ui-taskbar__right">
        <XpSystemTray icons={trayIcons} time={time} />
      </div>
    </div>
  );
}
