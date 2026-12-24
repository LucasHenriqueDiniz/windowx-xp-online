"use client";
import type { ReactNode } from "react";
import { Icon, Pic } from "@/art/Icon";
import { tr } from "@/lib/i18n";
import { MenuBar, type MenuItem } from "@/shell/Menu";

/** Barras que o Windows Explorer e o Internet Explorer dividem. */
export function Bars({ menus, children, icon, address, onGo }: { menus: [string, MenuItem[]][]; children: ReactNode; icon: string; address: ReactNode; onGo: () => void }) {
  return (
    <>
      <div className="menurow"><MenuBar menus={menus} /><span className="throbber"><Pic name="throbber" w={39} h={22} /></span></div>
      <div className="tb">{children}</div>
      <form className="address" onSubmit={(e) => { e.preventDefault(); onGo(); }}>
        <span>{tr("Endereço", "Address")}</span>
        <label><Icon name={icon} size={16} />{address}<Pic name="dropdown" w={15} h={18} className="drop" /></label>
        <button type="submit"><Pic name="go" w={20} h={20} />{tr("Ir", "Go")}</button>
      </form>
    </>
  );
}

export function BarButton({ pic, label, off, big = true, arrow, onClick }: { pic: ReactNode; label: string; off?: boolean; big?: boolean; arrow?: boolean; onClick?: () => void }) {
  return <button type="button" disabled={off} title={label} aria-label={label} onClick={onClick}>{pic}{big && <span>{label}</span>}{arrow && <b className="arrow down" />}</button>;
}
