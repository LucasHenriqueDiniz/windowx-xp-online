"use client";

import { useState } from "react";
import "./XpPrimitives.css";

export interface XpContextMenuItem {
  id: string;
  label?: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  items?: XpContextMenuItem[];
  separator?: boolean;
  onSelect?: () => void;
}

interface XpContextMenuProps {
  items: XpContextMenuItem[];
  className?: string;
}

function ContextMenuGroup({ items }: { items: XpContextMenuItem[] }) {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <div>
      {items.map((item) => {
        if (item.separator) {
          return <div key={item.id} className="xp-ui-context-menu__separator" />;
        }

        const hasSubmenu = Boolean(item.items?.length);
        const isOpen = openItem === item.id;

        return (
          <div
            key={item.id}
            className="xp-ui-context-menu__group"
            onMouseEnter={() => setOpenItem(hasSubmenu ? item.id : null)}
            onMouseLeave={() => setOpenItem((current) => (current === item.id ? null : current))}
          >
            <button
              type="button"
              className={`xp-ui-context-menu__item${item.disabled ? " is-disabled" : ""}${isOpen ? " is-open" : ""}`}
              disabled={item.disabled}
              onClick={() => {
                if (!hasSubmenu && !item.disabled) {
                  item.onSelect?.();
                }
              }}
            >
              <span className="xp-ui-context-menu__icon">{item.checked ? "✓" : ""}</span>
              <span className="xp-ui-context-menu__label">{item.label}</span>
              {hasSubmenu ? (
                <span className="xp-ui-context-menu__arrow">▶</span>
              ) : item.shortcut ? (
                <span className="xp-ui-context-menu__shortcut">{item.shortcut}</span>
              ) : (
                <span />
              )}
            </button>

            {hasSubmenu && isOpen ? (
              <div className="xp-ui-context-menu__submenu">
                <div className="xp-ui-context-menu">
                  <ContextMenuGroup items={item.items ?? []} />
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function XpContextMenu({ items, className = "" }: XpContextMenuProps) {
  return (
    <div className={`xp-ui-context-menu ${className}`.trim()}>
      <ContextMenuGroup items={items} />
    </div>
  );
}
