"use client";

import { useState } from "react";
import XpContextMenu, { type XpContextMenuItem } from "./XpContextMenu";
import "./XpPrimitives.css";

interface XpMenuBarProps {
  items: Array<{
    id: string;
    label?: string;
    separator?: boolean;
    options?: XpContextMenuItem[];
    onClick?: () => void;
  }>;
}

export default function XpMenuBar({ items }: XpMenuBarProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="xp-ui-menubar">
      {items.map((item) =>
        item.separator ? (
          <div key={item.id} className="xp-ui-menubar__separator" />
        ) : (
          <div
            key={item.id}
            className="xp-ui-menubar__group"
            onMouseLeave={() => setOpenMenuId((current) => (current === item.id ? null : current))}
          >
            <button
              type="button"
              className={`xp-ui-menubar__item${openMenuId === item.id ? " is-open" : ""}`}
              onClick={() => {
                if (item.options?.length) {
                  setOpenMenuId((current) => (current === item.id ? null : item.id));
                } else {
                  item.onClick?.();
                }
              }}
              onMouseEnter={() => {
                if (openMenuId) {
                  setOpenMenuId(item.options?.length ? item.id : null);
                }
              }}
            >
              {item.label}
            </button>
            {item.options?.length && openMenuId === item.id ? (
              <div className="xp-ui-menubar__dropdown">
                <XpContextMenu items={item.options} />
              </div>
            ) : null}
          </div>
        ),
      )}
    </div>
  );
}
