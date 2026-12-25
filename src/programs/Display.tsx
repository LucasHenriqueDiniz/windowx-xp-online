"use client";
import { useState } from "react";
import { Pic } from "@/art/Icon";
import { Wallpaper, WALLS } from "@/art/Wallpaper";
import type { Win } from "@/desktop/windows";
import { getLang, setLang, tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { useShell, useView } from "@/shell/context";
import { SAVER_KEY } from "@/shell/saver";

export default function Display({ win }: { win: Win }) {
  useLang();
  const { session, system } = useShell();
  const wall = useSignal(session.wall);
  const [v, show] = useView(win);
  const tab = v[0] ?? 1;
  const [pick, setPick] = useState(wall);
  const [saver, setSaver] = useState(() => localStorage.getItem(SAVER_KEY) !== "off");
  const [lang, pickLang] = useState(getLang);
  const changed = pick !== wall || lang !== getLang() || saver !== (localStorage.getItem(SAVER_KEY) !== "off");
  const apply = () => {
    if (pick !== wall) session.setWall(pick);
    localStorage.setItem(SAVER_KEY, saver ? "on" : "off");
    setLang(lang);
  };
  const TABS = [tr("Temas", "Themes"), tr("Área de trabalho", "Desktop"), tr("Proteção de tela", "Screen Saver"), tr("Aparência", "Appearance"), tr("Configurações", "Settings")];
  const screen = (what: React.ReactNode) => <div className="monitor"><Pic name="monitor" w={184} h={149} /><div>{what}</div></div>;

  return (
    <div className="props display">
      <div className="tabs" role="tablist">{TABS.map((t, i) => <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => show(i)}>{t}</button>)}</div>
      <div className="sheet" role="tabpanel">
        {tab === 0 && <>
          <p>{tr("Um tema é um plano de fundo mais um conjunto de sons, ícones e outros elementos para ajudá-lo a personalizar o computador com um clique.", "A theme is a background plus a set of sounds, icons, and other elements to help you personalize your computer with one click.")}</p>
          <label>{tr("Tema:", "Theme:")}<select defaultValue="xp"><option value="xp">Windows XP</option></select></label>
          <span>{tr("Exemplo:", "Sample:")}</span><div className="sample"><Wallpaper id={pick} /><section className="win active"><header><h2>{tr("Janela ativa", "Active Window")}</h2></header><div className="body">{tr("Texto da janela", "Window Text")}</div></section></div>
        </>}
        {tab === 1 && <>
          {screen(<Wallpaper id={pick} />)}
          <span>{tr("Plano de fundo:", "Background:")}</span>
          <ul role="listbox" aria-label={tr("Plano de fundo", "Background")}>
            {WALLS.map((w) => <li key={w.id} role="option" aria-selected={pick === w.id}><button type="button" className={pick === w.id ? "on" : ""} onClick={() => setPick(w.id)}>{w.name()}</button></li>)}
          </ul>
        </>}
        {tab === 2 && <>
          {screen(<span className="black" />)}
          <fieldset><legend>{tr("Proteção de tela", "Screen saver")}</legend>
            <select value={saver ? "on" : "off"} aria-label={tr("Proteção de tela", "Screen saver")} onChange={(e) => setSaver(e.target.value === "on")}><option value="off">{tr("(Nenhum)", "(None)")}</option><option value="on">Mystify</option></select>
            <button type="button" className="btn" onClick={() => system("standby")}>{tr("Visualizar", "Preview")}</button>
            <p>{tr("Aguardar: 5 minutos. Esta escolha é só sua.", "Wait: 5 minutes. This choice is yours only.")}</p>
          </fieldset>
        </>}
        {tab === 3 && <>
          <div className="sample"><Wallpaper id={wall} /><section className="win"><header><h2>{tr("Janela inativa", "Inactive Window")}</h2></header><div className="body" /></section><section className="win active"><header><h2>{tr("Janela ativa", "Active Window")}</h2></header><div className="body">{tr("Texto da janela", "Window Text")}</div></section></div>
          <label>{tr("Janelas e botões:", "Windows and buttons:")}<select defaultValue="xp"><option value="xp">{tr("Estilo do Windows XP", "Windows XP style")}</option></select></label>
          <label>{tr("Esquema de cores:", "Color scheme:")}<select defaultValue="blue"><option value="blue">{tr("Padrão (azul)", "Default (blue)")}</option></select></label>
        </>}
        {tab === 4 && <>
          {screen(<Wallpaper id={wall} />)}
          <span>{tr("Vídeo:", "Display:")}<br />{tr("Monitor Plug and Play em", "Plug and Play Monitor on")} {innerWidth} {tr("por", "by")} {innerHeight} pixels</span>
          <fieldset><legend>{tr("Idioma deste navegador", "Language of this browser")}</legend><select value={lang} aria-label={tr("Idioma", "Language")} onChange={(e) => pickLang(e.target.value === "en" ? "en" : "pt")}><option value="pt">Português (Brasil)</option><option value="en">English</option></select></fieldset>
        </>}
      </div>
      <div className="actions">
        <button type="button" className="btn main" onClick={() => { apply(); session.close(win.id); }}>OK</button>
        <button type="button" className="btn" onClick={() => session.close(win.id)}>{tr("Cancelar", "Cancel")}</button>
        <button type="button" className="btn" disabled={!changed} onClick={apply}>{tr("Aplicar", "Apply")}</button>
      </div>
    </div>
  );
}
