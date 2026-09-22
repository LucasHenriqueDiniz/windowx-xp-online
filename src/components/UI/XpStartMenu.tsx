"use client";

import "./XpPrimitives.css";

interface XpStartMenuEntry {
  id: string;
  label: string;
  icon: string;
  description?: string;
}

interface XpStartMenuProps {
  userLabel?: string;
  leftItems: XpStartMenuEntry[];
  rightItems: XpStartMenuEntry[];
}

function MenuEntry({ item, featured = false }: { item: XpStartMenuEntry; featured?: boolean }) {
  return (
    <button type="button" className={`xp-ui-start-menu__item${featured ? " is-featured" : ""}`}>
      <img src={item.icon} alt="" width={featured ? 30 : 24} height={featured ? 30 : 24} />
      <span className="xp-ui-start-menu__item-copy">
        <strong>{item.label}</strong>
        {item.description ? <small>{item.description}</small> : null}
      </span>
    </button>
  );
}

export default function XpStartMenu({ userLabel = "Online", leftItems, rightItems }: XpStartMenuProps) {
  return (
    <div className="xp-ui-start-menu">
      <div className="xp-ui-start-menu__header">
        <img src="/assets/icons/Users.png" alt="" width={44} height={44} />
        <span>{userLabel}</span>
      </div>
      <div className="xp-ui-start-menu__body">
        <div className="xp-ui-start-menu__left">
          {leftItems.map((item, index) => (
            <MenuEntry key={item.id} item={item} featured={index < 2} />
          ))}
        </div>
        <div className="xp-ui-start-menu__right">
          {rightItems.map((item) => (
            <MenuEntry key={item.id} item={item} />
          ))}
        </div>
      </div>
      <div className="xp-ui-start-menu__footer">
        <button type="button">Log Off</button>
        <button type="button">Turn Off Computer</button>
      </div>
    </div>
  );
}
