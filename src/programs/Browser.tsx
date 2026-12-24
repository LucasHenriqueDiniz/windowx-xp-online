"use client";
import { useState } from "react";
import { Icon, Pic } from "@/art/Icon";
import type { Win } from "@/desktop/windows";
import { getLang, tr, useLang } from "@/lib/i18n";
import { useAppValue, useShell, useView } from "@/shell/context";
import { BarButton, Bars } from "./Bars";

/**
 * O navegador mostra o acervo do Internet Archive (web.archive.org), ou seja,
 * os sites como eram na época. A página antiga roda isolada, sem acesso a nada daqui.
 */
const YEARS = Array.from({ length: 13 }, (_, i) => 1997 + i);
/** No Windows de todos só abre o que está nesta lista: a sala guarda o número. Só acrescente no fim. */
const SITES: [string, string, "pt" | "en" | ""][] = [
  ["UOL", "uol.com.br", "pt"], ["Terra", "terra.com.br", "pt"], ["iG", "ig.com.br", "pt"], ["Globo.com", "globo.com", "pt"], ["Cadê?", "cade.com.br", "pt"],
  ["Yahoo!", "yahoo.com", ""], ["Google", "google.com", ""], ["Orkut", "orkut.com", "pt"], ["Baixaki", "baixaki.com.br", "pt"], ["NASA", "nasa.gov", ""],
  ["Cartoon Network", "cartoonnetwork.com", ""], ["AltaVista", "altavista.com", "en"], ["GeoCities", "geocities.com", "en"], ["Ask Jeeves", "ask.com", "en"],
  ["CNN", "cnn.com", "en"], ["Neopets", "neopets.com", ""], ["Slashdot", "slashdot.org", "en"], ["IMDb", "imdb.com", "en"], ["BBC", "bbc.co.uk", "en"], ["LEGO", "lego.com", ""],
];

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
  useLang();
  const { session } = useShell();
  const [v, show] = useView(win);
  const [raw, setRaw] = useAppValue(win, "url");
  const typedPage = typeof raw === "string" && session.kind !== "plaza" ? PARTS.exec(raw) : null;
  const listed = v.length === 2 && SITES[v[0]] && YEARS.includes(v[1]) ? v : null;
  const site = typedPage?.[2] ?? (listed ? `http://www.${SITES[listed[0]][1]}/` : null);
  const [year, setYear] = useState(2002);
  const shownYear = typedPage ? Number(typedPage[1]) : (listed?.[1] ?? year);
  const url = site && archiveUrl(shownYear, typedPage ? site : SITES[listed![0]][1]);
  const [typed, setTyped] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [trail, setTrail] = useState<{ list: string[]; at: number }>({ list: [win.v], at: 0 });
  if (!typedPage && trail.list[trail.at] !== win.v) {
    const near = [trail.at - 1, trail.at + 1].find((i) => trail.list[i] === win.v);
    setTrail(near !== undefined ? { ...trail, at: near } : { list: [...trail.list.slice(0, trail.at + 1), win.v].slice(-20), at: Math.min(19, trail.at + 1) });
  }

  const pick = (n: number, y: number) => { setTyped(null); setBad(false); if (typedPage) setRaw(null); show(n, y); };
  function visit(address: string) {
    const href = siteFrom(address);
    const host = href ? new URL(href).hostname.replace(/^www\./, "") : "";
    const n = SITES.findIndex(([, s]) => s === host);
    if (n >= 0) return pick(n, shownYear);
    // Endereço digitado só vale em sala de amigos: na de todos, ninguém escolhe o que os outros veem.
    if (!href || session.kind === "plaza") return setBad(true);
    setTyped(null);
    setBad(false);
    setRaw(archiveUrl(shownYear, href));
  }
  const home = () => { setTyped(null); setBad(false); if (typedPage) setRaw(null); show(); };
  const step = (d: number) => show(...(trail.list[trail.at + d] ? trail.list[trail.at + d].split(",").map(Number) : []));
  const lang = getLang();

  return (
    <div className="ie">
      <Bars
        icon="ie" onGo={() => { if (typed !== null) visit(typed); }}
        address={<input value={typed ?? site ?? "about:inicio"} inputMode="url" autoCapitalize="off" spellCheck={false} aria-label={tr("Endereço", "Address")} onFocus={(e) => e.target.select()} onChange={(e) => setTyped(e.target.value)} />}
        menus={[
          [tr("Arquivo", "File"), [{ label: tr("Nova janela", "New Window"), hint: "Ctrl+N", onPick: () => session.open("browser") }, "-", { label: tr("Fechar", "Close"), onPick: () => session.close(win.id) }]],
          [tr("Editar", "Edit"), [{ label: tr("Recortar", "Cut"), off: true }, { label: tr("Copiar", "Copy"), off: true }, { label: tr("Colar", "Paste"), off: true }]],
          [tr("Exibir", "View"), [{ label: tr("Ano da página", "Page year"), sub: YEARS.map((y) => ({ label: String(y), mark: y === shownYear, onPick: () => { setYear(y); if (listed) pick(listed[0], y); else if (typedPage) setRaw(archiveUrl(y, typedPage[2])); } })) }, { label: tr("Atualizar", "Refresh"), hint: "F5", onPick: () => setTurn(turn + 1) }]],
          [tr("Favoritos", "Favorites"), SITES.map(([name], i) => ({ label: name, icon: "favorite", onPick: () => pick(i, shownYear), lang: SITES[i][2] })).filter((s) => !s.lang || s.lang === lang)],
          [tr("Ferramentas", "Tools"), [{ label: tr("Opções da Internet…", "Internet Options…"), off: true }]],
          [tr("Ajuda", "Help"), [{ label: tr("Sobre o Internet Explorer", "About Internet Explorer"), onPick: () => session.open("about") }]],
        ]}
      >
        <BarButton pic={<Pic name="back" w={28} h={28} />} label={tr("Voltar", "Back")} arrow off={trail.at === 0} onClick={() => step(-1)} />
        <BarButton pic={<Pic name="forward" w={28} h={28} />} label={tr("Avançar", "Forward")} big={false} arrow off={trail.at >= trail.list.length - 1} onClick={() => step(1)} />
        <BarButton pic={<Pic name="stop" w={26} h={26} />} label={tr("Parar", "Stop")} big={false} onClick={() => setLoaded(url)} />
        <BarButton pic={<Pic name="refresh" w={26} h={26} />} label={tr("Atualizar", "Refresh")} big={false} onClick={() => setTurn(turn + 1)} />
        <BarButton pic={<Pic name="home" w={26} h={26} />} label={tr("Página inicial", "Home")} big={false} onClick={home} />
        <hr />
        <BarButton pic={<Icon name="search" size={24} />} label={tr("Pesquisar", "Search")} onClick={home} />
        <BarButton pic={<Icon name="favorite" size={24} />} label={tr("Favoritos", "Favorites")} onClick={home} />
        <BarButton pic={<Pic name="history" w={26} h={26} />} label={tr("Histórico", "History")} big={false} onClick={home} />
      </Bars>
      {bad ? (
        <div className="noway">
          <h3><Icon name="info" size={32} />{tr("Não é possível exibir a página", "The page cannot be displayed")}</h3>
          <p>{session.kind === "plaza" ? tr("No Windows de todos só abrem os sites da página inicial. Para digitar qualquer endereço, use Minha sala.", "Everyone's Windows only opens the sites on the home page. To type any address, use My room.") : tr("Isso não parece um endereço de site.", "That does not look like a web address.")}</p>
          <button type="button" className="link" onClick={home}>{tr("Voltar à página inicial", "Back to the home page")}</button>
        </div>
      ) : url ? (
        <div className="page">
          {loaded !== url && <p className="slow">{tr("O acervo é lento e pode levar um minuto.", "The archive is slow and may take a minute.")}</p>}
          <iframe key={`${url} ${turn}`} src={url} title={site!} sandbox="allow-scripts allow-forms" referrerPolicy="no-referrer" onLoad={() => setLoaded(url)} />
        </div>
      ) : (
        <div className="portal">
          <h3>{tr("A internet como ela era", "The web as it was")}</h3>
          <p>{tr("Escolha o ano e um site. As páginas vêm do acervo do Internet Archive.", "Pick a year and a site. Pages come from the Internet Archive.")}</p>
          <div className="years">{YEARS.map((y) => <button key={y} type="button" className={y === year ? "on" : ""} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div>
          <ul>{SITES.map(([name, address, only], i) => (!only || only === lang) && <li key={address}><button type="button" onClick={() => pick(i, year)}><strong>{name}</strong><small>{address}</small></button></li>)}</ul>
        </div>
      )}
      <div className="status"><span><Icon name="ie" size={16} />{url && loaded !== url ? tr(`Abrindo a página ${site} (${shownYear})…`, `Opening page ${site} (${shownYear})…`) : tr("Concluído", "Done")}</span><i className={url && loaded !== url ? "busy" : ""} /><span className="zone"><Icon name="network" size={16} />Internet</span></div>
    </div>
  );
}
