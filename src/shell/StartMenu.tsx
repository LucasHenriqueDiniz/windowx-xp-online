"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Icon";
import { PROGRAMS, type ProgramId } from "@/desktop/programs";
import { placeAt, placeNumber, type PlaceId } from "@/desktop/places";
import { tr, useLang } from "@/lib/i18n";
import { NOTES } from "@/programs/notes";
import { displayName } from "@/sync/people";
import { useShell, type Where } from "./context";
import { MenuList, type MenuItem } from "./Menu";

const OFTEN: ProgramId[] = ["mines", "paint", "notepad", "calc", "player", "messenger"];

export function StartMenu({ onClose }: { onClose: () => void }) {
  useLang();
  const { session, system, enter, phone } = useShell();
  const [fly, setFly] = useState<"all" | "recent" | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const run = (id: ProgramId, v?: string) => { session.open(id, v); onClose(); };

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>(".cols button")?.focus({ preventScroll: true });
  }, []);

  function keys(e: React.KeyboardEvent) {
    if (e.key === "Escape") return onClose();
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const buttons = [...(ref.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }

  const app = (id: ProgramId, v?: string): MenuItem => ({ label: PROGRAMS[id].name(), icon: PROGRAMS[id].icon, onPick: () => run(id, v) });
  const other = (where: Where, kind: typeof session.kind, label: string, icon: string): MenuItem => ({ label, icon, mark: session.kind === kind, off: session.kind === kind, onPick: () => { onClose(); enter(where); } });
  const mail: MenuItem = { label: "Outlook Express", icon: "mail", onPick: () => run("error", "4") };

  const ALL: MenuItem[] = [
    { label: tr("Acessórios", "Accessories"), icon: "programs", sub: [
      { label: tr("Ferramentas do sistema", "System Tools"), icon: "programs", sub: [app("tasks"), app("restore")] },
      app("notepad"), app("calc"), app("paint"), app("cmd"), app("computer"),
    ] },
    { label: tr("Inicializar", "Startup"), icon: "programs", sub: [{ label: tr("(Vazio)", "(Empty)"), off: true }] },
    { label: tr("Jogos", "Games"), icon: "programs", sub: [app("mines")] },
    { label: tr("Outros computadores", "Other computers"), icon: "programs", sub: [
      other("plaza", "plaza", tr("O Windows de todo mundo", "Everyone's Windows"), "users"),
      other("mine", "friends", tr("Minha sala", "My room"), "shared"),
      other("solo", "solo", tr("Só eu", "Just me"), "computer"),
    ] },
    app("browser"), mail, app("player"), app("messenger"),
  ];
  const RECENT: MenuItem[] = NOTES.map((n, i) => ({ label: `${n.file()}.txt`, icon: "textfile", onPick: () => run("notepad", `${i},${n.text().length}`) }));

  const pinned = (id: string, icon: string, title: string, sub: string, onPick: () => void) => (
    <button key={id} type="button" className="pinned" onPointerEnter={() => setFly(null)} onClick={onPick}><Icon name={icon} size={32} /><span><strong>{title}</strong><small>{sub}</small></span></button>
  );
  const place = (id: PlaceId, bold = false) => {
    const n = placeNumber(id);
    return <button key={id} type="button" className={bold ? "bold" : ""} onPointerEnter={() => setFly(null)} onClick={() => run("computer", String(n))}><Icon name={placeAt(n).icon} size={24} /><span>{placeAt(n).name()}</span></button>;
  };
  const tool = (icon: string, label: string, onPick: () => void) => <button type="button" onPointerEnter={() => setFly(null)} onClick={onPick}><Icon name={icon} size={24} /><span>{label}</span></button>;

  return (
    <div className="start" ref={ref} onKeyDown={keys}>
      <header><button type="button" aria-label={tr("Trocar retrato", "Change picture")} onClick={() => { onClose(); system("account"); }}><Avatar a={session.profile.avatar} size={48} /></button><strong>{displayName(session.name, session.profile.avatar)}</strong></header>
      <div className="cols">
        <div className="left">
          {phone && fly === "all" ? <MenuList items={ALL} onDone={onClose} /> : <>
            {pinned("web", "ie", "Internet", "Internet Explorer", () => run("browser"))}
            {pinned("mail", "mail", "E-mail", "Outlook Express", () => run("error", "4"))}
            <hr />
            {OFTEN.map((id) => <button key={id} type="button" onPointerEnter={() => setFly(null)} onClick={() => run(id)}><Icon name={PROGRAMS[id].icon} size={32} /><span>{PROGRAMS[id].name()}</span></button>)}
          </>}
          <hr className="push" />
          <button type="button" className={`more${fly === "all" ? " on" : ""}`} aria-expanded={fly === "all"} onPointerEnter={(e) => e.pointerType === "mouse" && setFly("all")} onClick={() => setFly(phone && fly === "all" ? null : "all")}>{phone && fly === "all" ? tr("Voltar", "Back") : tr("Todos os programas", "All Programs")}<i /></button>
        </div>
        <div className="right">
          {place("documents", true)}
          <button type="button" className={`bold${fly === "recent" ? " on" : ""}`} aria-expanded={fly === "recent"} onPointerEnter={(e) => e.pointerType === "mouse" && setFly("recent")} onClick={() => setFly("recent")}><Icon name="recent" size={24} /><span>{tr("Documentos recentes", "My Recent Documents")}</span><b className="arrow" /></button>
          {phone && fly === "recent" && <MenuList items={RECENT} onDone={onClose} />}
          {place("pictures", true)}{place("music", true)}{place("computer", true)}
          <hr />
          {place("control")}{place("printers")}
          <hr />
          {session.kind === "friends" && tool("shared", tr("Chamar amigos", "Invite friends"), () => { onClose(); system("invite"); })}
          {tool("help", tr("Ajuda e suporte", "Help and Support"), () => run("about"))}
          {tool("search", tr("Pesquisar", "Search"), () => run("browser"))}
          {tool("run", tr("Executar…", "Run…"), () => run("run"))}
        </div>
      </div>
      <footer>
        <button type="button" onClick={() => { onClose(); system("logoff"); }}><Icon name="logoff" size={24} />{tr("Fazer logoff", "Log Off")}</button>
        <button type="button" onClick={() => { onClose(); system("shutdown"); }}><Icon name="power" size={24} />{tr("Desligar o computador", "Turn Off Computer")}</button>
      </footer>
      {!phone && fly === "all" && <div className="fly all"><MenuList items={ALL} onDone={onClose} /></div>}
      {!phone && fly === "recent" && <div className="fly recent"><MenuList items={RECENT} onDone={onClose} /></div>}
    </div>
  );
}
