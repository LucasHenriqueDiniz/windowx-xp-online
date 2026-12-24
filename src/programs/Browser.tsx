"use client";
import { useState } from "react";
import { Icon } from "@/art/Sprite";
import type { Win } from "@/desktop/windows";
import { getLang, tr } from "@/lib/i18n";
import { useAppValue } from "@/shell/context";

/**
 * O navegador mostra o acervo do Internet Archive (web.archive.org), ou seja,
 * os sites como eram na época. A página antiga roda isolada, sem acesso a nada daqui.
 */
const YEARS = Array.from({ length: 13 }, (_, i) => 1997 + i);
const SITES: { pt: [string, string][]; en: [string, string][] } = {
  pt: [["UOL", "uol.com.br"], ["Terra", "terra.com.br"], ["iG", "ig.com.br"], ["Globo.com", "globo.com"], ["Cadê?", "cade.com.br"], ["Humor Tadela", "humortadela.com.br"], ["Yahoo!", "yahoo.com"], ["Google", "google.com"], ["Orkut", "orkut.com"], ["Baixaki", "baixaki.com.br"], ["NASA", "nasa.gov"], ["Cartoon Network", "cartoonnetwork.com.br"]],
  en: [["Yahoo!", "yahoo.com"], ["Google", "google.com"], ["AltaVista", "altavista.com"], ["GeoCities", "geocities.com"], ["Ask Jeeves", "ask.com"], ["CNN", "cnn.com"], ["Newgrounds", "newgrounds.com"], ["Neopets", "neopets.com"], ["NASA", "nasa.gov"], ["Slashdot", "slashdot.org"], ["IMDb", "imdb.com"], ["BBC", "bbc.co.uk"]],
};

export const archiveUrl = (year: number, site: string) => `https://web.archive.org/web/${year}0615if_/${site}`;

/** Aceita "uol.com.br" ou "http://uol.com.br/x". Devolve null para o que não é endereço da web. */
export function siteFrom(typed: string): string | null {
  const text = typed.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `http://${text}`);
    return url.hostname.includes(".") && /^[!-~]+$/.test(url.href) && url.href.length < 240 ? url.href : null;
  } catch {
    return null;
  }
}

const PARTS = /^https:\/\/web\.archive\.org\/web\/(\d{4})0615if_\/(https?:\/\/[!-~]+)$/;

export default function Browser({ win }: { win: Win }) {
  const [raw, setRaw] = useAppValue(win, "url");
  const found = typeof raw === "string" ? PARTS.exec(raw) : null;
  const [year, setYear] = useState(2002);
  const [typed, setTyped] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const shownYear = found ? Number(found[1]) : year;

  function visit(address: string, y = shownYear) {
    const site = siteFrom(address);
    setBad(!site);
    if (!site) return;
    setTyped(null);
    setYear(y);
    setRaw(archiveUrl(y, site));
  }
  const home = () => { setRaw(null); setTyped(null); setBad(false); };

  return (
    <div className="ie">
      <form className="address" onSubmit={(e) => { e.preventDefault(); if (typed !== null) visit(typed); }}>
        <button type="button" onClick={home} title={tr("Página inicial", "Home page")} aria-label={tr("Página inicial", "Home page")}><Icon name="browser" size={22} /></button>
        <label><span>{tr("Endereço", "Address")}</span><input value={typed ?? found?.[2] ?? ""} inputMode="url" autoCapitalize="off" spellCheck={false} placeholder="uol.com.br" onChange={(e) => setTyped(e.target.value)} /></label>
        <select value={shownYear} aria-label={tr("Ano", "Year")} onChange={(e) => { const y = Number(e.target.value); setYear(y); if (found) visit(found[2], y); }}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
        <button type="submit" className="btn">{tr("Ir", "Go")}</button>
      </form>
      {bad && <p className="bad" role="alert">{tr("Isso não parece um endereço de site.", "That does not look like a web address.")}</p>}
      {found ? (
        <div className="page">
          {loaded !== raw && <div className="dial"><Icon name="network" size={48} /><p>{tr(`Discando para ${shownYear}… o acervo é lento e pode levar um minuto.`, `Dialing ${shownYear}… the archive is slow and may take a minute.`)}</p><i /></div>}
          <iframe key={raw as string} src={raw as string} title={found[2]} sandbox="allow-scripts allow-forms" referrerPolicy="no-referrer" onLoad={() => setLoaded(raw as string)} />
          <p className="status"><span>{tr("Acervo do Internet Archive. Não abriu? Tente outro ano.", "From the Internet Archive. Did not open? Try another year.")}</span><a href={raw as string} target="_blank" rel="noopener noreferrer">{tr("Abrir em outra aba", "Open in a new tab")}</a></p>
        </div>
      ) : (
        <div className="portal">
          <h3>{tr("A internet como ela era", "The web as it was")}</h3>
          <p>{tr("Escolha o ano e um site. As páginas vêm do acervo do Internet Archive.", "Pick a year and a site. Pages come from the Internet Archive.")}</p>
          <div className="years">{YEARS.map((y) => <button key={y} type="button" className={y === year ? "on" : ""} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div>
          <ul>{SITES[getLang()].map(([name, url]) => <li key={url}><button type="button" onClick={() => visit(url, year)}><strong>{name}</strong><small>{url}</small></button></li>)}</ul>
        </div>
      )}
    </div>
  );
}
