"use client";
import { useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon } from "@/art/Icon";
import { setLang, tr, useLang } from "@/lib/i18n";
import { loadProfile, saveProfile } from "@/sync/people";
import type { Where } from "./context";
import { Brand } from "./Screens";

type Choice = "plaza" | "mine" | "solo";

/** Tela de logon. Ninguém passa por aqui para entrar: ela só aparece para quem faz logoff. */
export function Logon({ lost, onEnter, onOff }: { lost: boolean; onEnter: (where: Where) => void; onOff: () => void }) {
  const lang = useLang();
  const [me, setMe] = useState(loadProfile);
  const [picked, setPicked] = useState<Choice | null>(null);

  const ACCOUNTS: [Choice, number, string, string][] = [
    ["plaza", 4, tr("Todo mundo", "Everyone"), tr("O mesmo Windows para quem estiver no site", "The same Windows for whoever is on the site")],
    ["mine", 6, tr("Minha sala", "My room"), tr("Um computador para você e quem tiver o link", "A computer for you and whoever has the link")],
    ["solo", me.avatar, tr("Só eu", "Just me"), tr("Fica neste navegador, funciona sem internet", "Stays in this browser, works offline")],
  ];

  function pick(id: Choice) {
    if (id === "mine" && picked !== "mine") return setPicked(id);
    saveProfile(me);
    onEnter(id);
  }

  return (
    <div className={`screen luna logon${picked ? " chosen" : ""}`}>
      <header />
      <main>
        <section className="who"><Brand /><p>{lost ? tr("Esta sala não existe mais. Peça outro link ao seu amigo ou escolha um usuário", "This room no longer exists. Ask your friend for a new link or pick a user") : tr("Para começar, clique no seu nome de usuário", "To begin, click your user name")}</p></section>
        <section className="where">
          {ACCOUNTS.map(([id, a, title, text]) => (
            <div key={id} className={`user${picked === id ? " on" : ""}`}>
              <button type="button" data-enter={id} onClick={() => pick(id)}><Avatar a={a} size={48} /><span><strong>{title}</strong><small>{picked === id ? tr("Digite seu nome (se quiser)", "Type your name (optional)") : text}</small></span></button>
              {picked === id && (
                <form onSubmit={(e) => { e.preventDefault(); pick(id); }}>
                  <input value={me.name} maxLength={20} autoFocus onChange={(e) => setMe({ ...me, name: e.target.value })} aria-label={tr("Seu nome", "Your name")} />
                  <button type="submit" aria-label={tr("Entrar", "Sign in")} />
                </form>
              )}
            </div>
          ))}
        </section>
      </main>
      <footer>
        <button type="button" onClick={onOff}><Icon name="power" size={24} />{tr("Desligar o computador", "Turn off computer")}</button>
        <p>{tr("Depois de fazer logon, você pode trocar seu retrato clicando nele no menu Iniciar.", "After you log on, you can change your picture by clicking it on the Start menu.")} <button type="button" onClick={() => setLang(lang === "pt" ? "en" : "pt")}>{lang === "pt" ? "English" : "Português"}</button></p>
      </footer>
    </div>
  );
}
