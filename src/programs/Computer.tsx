"use client";
import { useEffect, useState } from "react";
import { Avatar } from "@/art/Avatar";
import { Icon, Pic } from "@/art/Icon";
import { Wallpaper, WALLS } from "@/art/Wallpaper";
import { DESKTOP_ICONS, PROGRAMS, type ProgramId } from "@/desktop/programs";
import { PLACES, placeAt, placeNumber, type PlaceId } from "@/desktop/places";
import type { Win } from "@/desktop/windows";
import { getLang, setLang, tr, useLang } from "@/lib/i18n";
import { useSignal } from "@/lib/signal";
import { play } from "@/lib/sounds";
import { useShell, useView } from "@/shell/context";
import { MessageBox } from "@/shell/MessageBox";
import { displayName } from "@/sync/people";
import { BarButton, Bars } from "./Bars";
import { NOTES } from "./notes";
import { lasts, TUNES } from "./tunes";

interface Entry {
  id: string;
  icon: React.ReactNode;
  name: string;
  info?: string;
  open: () => void;
  /** O que acontece ao excluir. Sem isto, o arquivo está sempre "em uso". */
  erase?: () => void;
}
interface Task {
  icon: string;
  label: string;
  run: () => void;
}
interface Folder {
  tasks: Task[];
  groups: [string, Entry[]][];
  look?: "list" | "thumbs" | "categories";
  empty?: string;
}

const PARENT: Record<PlaceId, PlaceId | null> = {
  computer: null, disk: "computer", documents: null, pictures: "documents", music: "documents", control: "computer", bin: null, network: null,
  windows: "disk", programs: "disk", system32: "windows", printers: "control",
};
const PATHS: Partial<Record<PlaceId, string>> = { disk: "C:\\", windows: "C:\\WINDOWS", system32: "C:\\WINDOWS\\system32", programs: "C:\\Arquivos de programas" };
const DLLS = ["advapi32.dll", "bagunca.dll", "calc.exe", "cmd.exe", "comctl32.dll", "gdi32.dll", "hal.dll", "kernel32.dll", "mspaint.exe", "naomexer.dll", "notepad.exe", "ntoskrnl.exe", "shell32.dll", "user32.dll", "vaidarruim.dll", "winmine.exe"];
const EXE: Record<string, ProgramId> = { "calc.exe": "calc", "cmd.exe": "cmd", "mspaint.exe": "paint", "notepad.exe": "notepad", "winmine.exe": "mines" };
const folderIcon = (name = "folder") => <Icon name={name} size={48} />;

export default function Computer({ win }: { win: Win }) {
  useLang();
  const { session, phone, system, enter } = useShell();
  const [v, show] = useView(win);
  const place = placeAt(v[0]).id;
  const icons = useSignal(session.icons);
  const people = useSignal(session.people);
  const wall = useSignal(session.wall);
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState<Entry | null>(null);
  // Voltar e Avançar são de quem olha: guardam por onde esta janela passou.
  const [trail, setTrail] = useState<{ list: PlaceId[]; at: number }>({ list: [place], at: 0 });
  if (trail.list[trail.at] !== place) {
    const near = trail.list[trail.at - 1] === place ? trail.at - 1 : trail.list[trail.at + 1] === place ? trail.at + 1 : null;
    setTrail(near !== null ? { ...trail, at: near } : { list: [...trail.list.slice(0, trail.at + 1), place].slice(-20), at: Math.min(19, trail.at + 1) });
    setPicked(null);
  }
  useEffect(() => { play("navigate"); }, [place]);

  const go = (id: PlaceId) => show(placeNumber(id));
  const parent = PARENT[place];
  const thrown = DESKTOP_ICONS.filter((i) => icons[i.id]?.x === 1);

  const folder = ((): Folder => {
    const dir = (id: PlaceId, icon = "folder", info?: string): Entry => ({ id, icon: folderIcon(icon), name: placeAt(placeNumber(id)).name(), info, open: () => show(placeNumber(id)) });
    const app = (id: ProgramId, name?: string): Entry => ({ id: name ?? id, icon: folderIcon(PROGRAMS[id].icon), name: name ?? PROGRAMS[id].name(), open: () => session.open(id) });
    const dud = (icon: string, name: string, message: string, info?: string): Entry => ({ id: name, icon: folderIcon(icon), name, info, open: () => session.open("error", message) });
    const note = (i: number): Entry => ({ id: `note${i}`, icon: folderIcon("textfile"), name: `${NOTES[i].file()}.txt`, info: tr("Documento de texto\n1 KB", "Text Document\n1 KB"), open: () => session.open("notepad", `${i},${NOTES[i].text().length}`) });
    switch (place) {
      case "computer": return {
        tasks: [
          { icon: "sysinfo", label: tr("Exibir informações do sistema", "View system information"), run: () => session.open("about") },
          { icon: "installer", label: tr("Adicionar ou remover programas", "Add or remove programs"), run: () => show(placeNumber("programs")) },
          { icon: "control", label: tr("Alterar uma configuração", "Change a setting"), run: () => show(placeNumber("control")) },
        ],
        groups: [
          [tr("Arquivos armazenados neste computador", "Files Stored on This Computer"), [{ ...dir("documents", "folder"), name: tr("Documentos compartilhados", "Shared Documents") }]],
          [tr("Unidades de disco rígido", "Hard Disk Drives"), [dir("disk", "disk")]],
          [tr("Dispositivos com armazenamento removível", "Devices with Removable Storage"), [dud("floppy", tr("Disquete de 3½ (A:)", "3½ Floppy (A:)"), "0"), { id: "cd", icon: folderIcon("cd"), name: tr("CD do primo (D:)", "Cousin's CD (D:)"), open: () => show(placeNumber("music")) }]],
        ],
      };
      case "disk": return { tasks: [], groups: [["", [dir("programs"), dir("documents", "folder"), dir("windows")]]] };
      case "documents": return { tasks: [], groups: [["", [dir("pictures", "pictures"), dir("music", "music"), ...NOTES.map((_, i) => note(i)), dud("jpeg", tr("fotos_da_festa.jpg.exe", "party_pics.jpg.exe"), "9", tr("Aplicativo\n13 KB", "Application\n13 KB"))]]] };
      case "pictures": return {
        look: "thumbs",
        tasks: [{ icon: "display", label: tr("Definir como plano de fundo", "Set as desktop background"), run: () => { const w = WALLS.find((x) => x.id === picked); if (w) session.setWall(w.id); else play("ding"); } }],
        groups: [["", WALLS.filter((w) => w.id !== "none").map((w): Entry => ({ id: w.id, icon: <span className="thumb"><Wallpaper id={w.id} /></span>, name: w.name(), open: () => session.setWall(w.id) }))]],
      };
      case "music": return {
        look: "list",
        tasks: [{ icon: "player", label: tr("Tocar tudo", "Play all"), run: () => session.open("player", `0,${Math.round(session.shared.now())}`) }],
        groups: [["", TUNES.map((t, i): Entry => ({ id: `tune${i}`, icon: folderIcon("music"), name: tr(...t.name), info: lasts(t), open: () => session.open("player", `${i},${Math.round(session.shared.now())}`) }))]],
      };
      case "control": return {
        look: "categories",
        tasks: [],
        groups: [[tr("Selecione uma categoria", "Pick a category"), [
          { ...app("display"), icon: folderIcon("appearance"), name: tr("Aparência e temas", "Appearance and Themes") },
          { ...dir("printers", "printer"), name: tr("Impressoras e outros itens de hardware", "Printers and Other Hardware") },
          { ...dir("network", "connection"), name: tr("Conexões de rede e de Internet", "Network and Internet Connections") },
          { id: "accounts", icon: folderIcon("users"), name: tr("Contas de usuário", "User Accounts"), open: () => system("account") },
          { ...dir("programs", "installer"), name: tr("Adicionar ou remover programas", "Add or Remove Programs") },
          { id: "lang", icon: folderIcon("keyboard"), name: tr("Data, hora, idioma e opções regionais (mudar para English)", "Date, Time, Language, and Regional Options (switch to Português)"), open: () => setLang(getLang() === "pt" ? "en" : "pt") },
          { ...app("player"), icon: folderIcon("sound"), name: tr("Sons, fala e dispositivos de áudio", "Sounds, Speech, and Audio Devices") },
          { ...app("tasks"), icon: folderIcon("performance"), name: tr("Desempenho e manutenção", "Performance and Maintenance") },
          dud("security", tr("Central de segurança", "Security Center"), "9"),
        ]]],
      };
      case "bin": return {
        tasks: [
          { icon: "bin", label: tr("Esvaziar Lixeira", "Empty Recycle Bin"), run: () => session.emptyBin() },
          { icon: "restore", label: tr("Restaurar todos os itens", "Restore all items"), run: () => thrown.forEach((i) => session.restoreIcon(i.id)) },
        ],
        empty: tr("Arraste um ícone da área de trabalho para a Lixeira e ele some para todos.", "Drag a desktop icon to the Recycle Bin and it is gone for everyone."),
        groups: [["", thrown.map((i): Entry => ({ id: i.id, icon: folderIcon(i.icon), name: i.name(), info: tr("Clique duas vezes para restaurar", "Double-click to restore"), open: () => session.restoreIcon(i.id) }))]],
      };
      case "network": return {
        tasks: session.kind === "friends" ? [{ icon: "shared", label: tr("Chamar amigos", "Invite friends"), run: () => system("invite") }] : [],
        groups: [
          [tr("Pessoas neste computador", "People on this computer"), (session.kind === "solo" ? [] : people).map((p): Entry => ({ id: p.uid, icon: <Avatar a={p.a} size={48} />, name: displayName(p.n, p.a), info: p.uid === session.uid ? tr("você", "you") : tr("conectado agora", "logged on now"), open: () => session.open("messenger") }))],
          [tr("Outros computadores", "Other computers"), [
            { id: "plaza", icon: folderIcon("network"), name: tr("O Windows de todo mundo", "Everyone's Windows"), open: () => (session.kind === "plaza" ? play("ding") : enter("plaza")) },
            { id: "mine", icon: folderIcon("shared"), name: tr("Minha sala", "My room"), open: () => (session.kind === "friends" ? play("ding") : enter("mine")) },
            { id: "solo", icon: folderIcon("computer"), name: tr("Só eu", "Just me"), open: () => (session.kind === "solo" ? play("ding") : enter("solo")) },
          ]],
        ],
      };
      case "windows": return { tasks: [], groups: [["", [{ ...dir("system32"), erase: () => system("crash") }, app("computer", "explorer.exe"), app("notepad", "notepad.exe"), app("tasks", "taskman.exe"), dud("sysfile", "win.ini", "3")]]] };
      case "system32": return { look: "list", tasks: [], groups: [["", DLLS.map((f): Entry => (EXE[f] ? app(EXE[f], f) : { ...dud("sysfile", f, "3"), erase: () => system("crash") }))]] };
      case "programs": return { tasks: [], groups: [["", (["browser", "messenger", "player", "mines", "paint", "calc", "notepad", "cmd", "restore"] as ProgramId[]).map((p) => app(p))]] };
      case "printers": return { tasks: [], groups: [["", [dud("printer", tr("Impressora da escola", "School printer"), "5", tr("0 documentos\nSem papel", "0 documents\nOut of paper")), dud("printer", "Fax", "5")]]] };
    }
  })();

  const entries = folder.groups.flatMap(([, list]) => list);
  const item = entries.find((e) => e.id === picked);
  const locked = place === "computer" || place === "control" || place === "network" || place === "bin" || place === "printers" || place === "disk";
  const tasks: Task[] = [
    ...folder.tasks,
    ...(locked ? [] : item
      ? [{ icon: "bin", label: tr("Excluir este item", "Delete this item"), run: () => setAsking(item) }]
      : [{ icon: "folder", label: tr("Criar uma nova pasta", "Make a new folder"), run: () => session.open("error", "2") }]),
  ];
  const others = ([parent, "computer", "documents", "network", "control"] as (PlaceId | null)[]).filter((p, i, all): p is PlaceId => !!p && p !== place && all.indexOf(p) === i).slice(0, 4);
  const here = placeAt(v[0]);
  const section = (title: string, body: React.ReactNode, key: string) => <section key={key}><h3>{title}<Pic name="pullup" w={19} h={19} /></h3><div>{body}</div></section>;

  return (
    <div className="explorer">
      <Bars
        icon={here.icon} address={<span>{PATHS[place] ?? here.name()}</span>} onGo={() => play("navigate")}
        menus={[
          [tr("Arquivo", "File"), [{ label: tr("Abrir", "Open"), off: !item, bold: true, onPick: () => item?.open() }, { label: tr("Excluir", "Delete"), off: !item || locked, onPick: () => item && setAsking(item) }, "-", { label: tr("Fechar", "Close"), onPick: () => session.close(win.id) }]],
          [tr("Editar", "Edit"), [{ label: tr("Desfazer", "Undo"), off: true, hint: "Ctrl+Z" }, "-", { label: tr("Recortar", "Cut"), off: true, hint: "Ctrl+X" }, { label: tr("Copiar", "Copy"), off: true, hint: "Ctrl+C" }, { label: tr("Colar", "Paste"), off: true, hint: "Ctrl+V" }]],
          [tr("Exibir", "View"), [{ label: tr("Ir para", "Go To"), sub: PLACES.map((p, i) => ({ label: p.name(), icon: p.icon, mark: false, onPick: () => show(i) })) }, { label: tr("Atualizar", "Refresh"), hint: "F5", onPick: () => play("navigate") }]],
          [tr("Favoritos", "Favorites"), [{ label: "Internet Explorer", icon: "ie", onPick: () => session.open("browser") }]],
          [tr("Ferramentas", "Tools"), [{ label: tr("Mapear unidade de rede…", "Map Network Drive…"), onPick: () => session.open("error", "0") }]],
          [tr("Ajuda", "Help"), [{ label: tr("Sobre o Windows", "About Windows"), onPick: () => session.open("about") }]],
        ]}
      >
        <BarButton pic={<Pic name="back" w={28} h={28} />} label={tr("Voltar", "Back")} arrow off={trail.at === 0} onClick={() => go(trail.list[trail.at - 1])} />
        <BarButton pic={<Pic name="forward" w={28} h={28} />} label={tr("Avançar", "Forward")} big={false} arrow off={trail.at >= trail.list.length - 1} onClick={() => go(trail.list[trail.at + 1])} />
        <BarButton pic={<Pic name="up" w={26} h={26} />} label={tr("Acima", "Up")} big={false} off={!parent} onClick={() => parent && go(parent)} />
        <hr />
        <BarButton pic={<Icon name="search" size={24} />} label={tr("Pesquisar", "Search")} onClick={() => session.open("browser")} />
        <BarButton pic={<Icon name="folderopen" size={24} />} label={tr("Pastas", "Folders")} onClick={() => go("disk")} />
      </Bars>
      <div className="panes">
        <aside>
          {tasks.length > 0 && section(place === "computer" ? tr("Tarefas do sistema", "System Tasks") : place === "bin" ? tr("Tarefas da Lixeira", "Recycle Bin Tasks") : place === "pictures" ? tr("Tarefas de imagem", "Picture Tasks") : place === "music" ? tr("Tarefas de música", "Music Tasks") : tr("Tarefas de arquivo e pasta", "File and Folder Tasks"),
            tasks.map((t) => <button key={t.label} type="button" onClick={t.run}><Icon name={t.icon} size={16} />{t.label}</button>), "tasks")}
          {section(tr("Outros locais", "Other Places"), others.map((p) => <button key={p} type="button" onClick={() => go(p)}><Icon name={placeAt(placeNumber(p)).icon} size={16} />{placeAt(placeNumber(p)).name()}</button>), "others")}
          {section(tr("Detalhes", "Details"), <p><strong>{item?.name ?? here.name()}</strong>{item?.info ?? (place === "bin" ? tr("Pasta do sistema", "System Folder") : tr("Pasta de arquivos", "File Folder"))}</p>, "details")}
        </aside>
        <div className={`files ${folder.look ?? ""}`} onPointerDown={(e) => e.target === e.currentTarget && setPicked(null)}>
          {folder.empty && !entries.length && <p className="hint">{folder.empty}</p>}
          {folder.groups.filter(([, list]) => list.length).map(([title, list]) => (
            <div key={title} className="group">
              {title && <h4>{title}</h4>}
              <div>{list.map((e) => (
                <button
                  key={e.id} type="button" className={`${picked === e.id ? "on" : ""}${place === "pictures" && wall === e.id ? " set" : ""}`} data-entry={e.id}
                  onClick={(ev) => { setPicked(e.id); if (phone || ev.detail === 0 || folder.look === "categories") e.open(); }}
                  onDoubleClick={() => !phone && folder.look !== "categories" && e.open()}
                >{e.icon}<span>{e.name}{e.info && <small>{e.info}</small>}</span></button>
              ))}</div>
            </div>
          ))}
        </div>
      </div>
      {asking && (
        <MessageBox
          title={tr("Confirmar exclusão", "Confirm File Delete")} icon="question"
          text={tr(`Tem certeza de que deseja enviar '${asking.name}' para a Lixeira?`, `Are you sure you want to send '${asking.name}' to the Recycle Bin?`)}
          buttons={[[tr("Sim", "Yes"), () => { setAsking(null); if (asking.erase) asking.erase(); else session.open("error", "3"); }], [tr("Não", "No"), () => setAsking(null)]]}
          onClose={() => setAsking(null)}
        />
      )}
    </div>
  );
}
