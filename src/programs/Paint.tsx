"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent as Ptr } from "react";
import { SLOTS, type Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { download } from "./Notepad";
import { PaintIcon } from "./PaintIcon";
import { BRUSH, decodeStroke, encodeStroke, ERASER, isLong, isShape, LINE, MAX_STROKES, PALETTE, PAPER, Paper, paintTo, strokeKey, WHITE, type Stroke, type Tool } from "./strokes";

type Pick = Tool | "pick" | "zoom";
/** Na ordem da caixa do XP. `null` ainda não existe aqui e aparece apagada. */
const TOOLS: [string, Pick | null, () => string][] = [
  ["freeselect", null, () => tr("Selecionar área irregular", "Free-Form Select")], ["select", null, () => tr("Selecionar", "Select")],
  ["eraser", "eraser", () => tr("Apagador/Apagador colorido", "Eraser/Color Eraser")], ["fill", "fill", () => tr("Preencher com cor", "Fill With Color")],
  ["pick", "pick", () => tr("Selecionar cor", "Pick Color")], ["zoom", "zoom", () => tr("Lente de aumento", "Magnifier")],
  ["pencil", "pencil", () => tr("Lápis", "Pencil")], ["brush", "brush", () => tr("Pincel", "Brush")],
  ["spray", "spray", () => tr("Spray", "Airbrush")], ["text", null, () => tr("Texto", "Text")],
  ["line", "line", () => tr("Linha", "Line")], ["curve", null, () => tr("Curva", "Curve")],
  ["rect", "rect", () => tr("Retângulo", "Rectangle")], ["polygon", null, () => tr("Polígono", "Polygon")],
  ["oval", "oval", () => tr("Elipse", "Ellipse")], ["round", "round", () => tr("Retângulo arredondado", "Rounded Rectangle")],
];
const ZOOMS = [1, 2, 4];
const INK_EVERY = 130;
const INK_POINTS = 32;

/** O traço no meio do caminho vai resumido: o banco aceita poucas letras, e o traço inteiro chega em seguida. */
function summary(s: Stroke): Stroke {
  const step = Math.max(1, Math.ceil(s.points.length / INK_POINTS));
  const last = s.points.length - 1;
  return { ...s, points: s.points.filter((_, i) => i % step === 0 || i === last) };
}

export default function Paint({ win }: { win: Win }) {
  const { session, phone } = useShell();
  const backend = session.shared;
  const [tool, setTool] = useState<Pick>("pencil");
  const [front, setFront] = useState(0);
  const [back, setBack] = useState(WHITE);
  const [width, setWidth] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [spot, setSpot] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useRef<Paper | null>(null);
  const draft = useRef<Paper | null>(null);
  const strokes = useRef(new Map<string, Stroke>());
  /** Último número já riscado no papel. Se chegar um menor, o papel é refeito do começo. */
  const last = useRef("");
  const stale = useRef(true);
  const frame = useRef(0);
  /** Quando o papel foi refeito por último e quanto demorou. */
  const redo = useRef({ at: -Infinity, took: 0 });
  const live = useRef<Stroke | null>(null);
  const inks = useRef(new Map<string, Stroke>());
  const mine = useRef<{ key: string; code: string }[]>([]);
  const inkAt = useRef(0);
  const path = `app/${win.id}/strokes`;
  const slot = SLOTS.indexOf(win.id);

  const render = useCallback(function render() {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    const sheet = (paper.current ??= new Paper());
    const now = performance.now();
    // Folha cheia demora para refazer. Se alguém ficar apagando sem parar, a página ainda respira.
    if (stale.current && now - redo.current.at < redo.current.took * 5) {
      frame.current = requestAnimationFrame(render);
      return;
    }
    if (stale.current) {
      sheet.clear();
      const keys = [...strokes.current.keys()].sort();
      for (const k of keys) sheet.apply(strokes.current.get(k)!);
      last.current = keys.at(-1) ?? "";
      stale.current = false;
      redo.current = { at: now, took: performance.now() - now };
    }
    if (!live.current && !inks.current.size) return paintTo(g, sheet);
    // O que ainda está saindo do lápis, meu e dos outros, vai num rascunho por cima.
    const over = (draft.current ??= new Paper());
    over.dots.set(sheet.dots);
    for (const s of inks.current.values()) over.apply(s);
    if (live.current) over.apply(live.current);
    paintTo(g, over);
  }, []);
  const later = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(render);
  }, [render]);

  const put = useCallback((key: string, s: Stroke) => {
    const old = strokes.current.get(key);
    if (old && encodeStroke(old) === encodeStroke(s)) return;
    strokes.current.set(key, s);
    if (old || key < last.current) stale.current = true;
    else {
      if (!stale.current) (paper.current ??= new Paper()).apply(s);
      last.current = key;
    }
    later();
  }, [later]);
  const drop = useCallback((key: string) => {
    if (strokes.current.delete(key)) stale.current = true;
    later();
  }, [later]);

  useEffect(() => {
    const all = strokes.current, drawing = inks.current;
    later();
    const stop = backend.watchChildren(path, {
      set: (k, v) => { const s = decodeStroke(v); if (s) put(k, s); },
      remove: drop,
    });
    const ink = (uid: string, raw: string | null) => {
      const cut = raw?.indexOf(",") ?? -1;
      const s = raw && Number(raw.slice(0, cut)) === slot ? decodeStroke(raw.slice(cut + 1)) : null;
      if (s && s.tool !== "fill") drawing.set(uid, s);
      else if (!drawing.delete(uid)) return;
      later();
    };
    session.inking.add(ink);
    return () => {
      stop();
      session.inking.delete(ink);
      cancelAnimationFrame(frame.current);
      all.clear();
      drawing.clear();
      stale.current = true;
    };
  }, [backend, path, put, drop, later, session, slot]);

  async function commit(stroke: Stroke) {
    session.touch(win.id);
    const code = encodeStroke(stroke);
    // O próximo número pode ter sido usado por outra pessoa: pula alguns ao acaso, para não colidir de novo.
    let n = Math.max(-1, ...[...strokes.current.keys()].map(Number)) + 1;
    for (let tries = 0; tries < 10; tries++) {
      if (n >= MAX_STROKES) {
        // Folha cheia. No Windows de todos, a bagunça continua numa folha nova.
        if (session.kind !== "plaza") {
          play("error");
          return session.tell(tr("A folha encheu", "The page is full"), tr("Salve o desenho e comece outro em Arquivo, Novo.", "Save the drawing and start another in File, New."), "paint");
        }
        await backend.patch({ [path]: null });
        n = 0;
      }
      const key = strokeKey(n);
      if (!strokes.current.has(key)) {
        put(key, stroke);
        if (await backend.claim(`${path}/${key}`, code)) {
          mine.current.push({ key, code });
          return;
        }
        if (strokes.current.get(key) === stroke) drop(key);
      }
      n += 1 + Math.floor(Math.random() * 3);
    }
  }

  const at = (e: Ptr): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    const inside = (v: number, max: number) => Math.round(Math.min(max + 50, Math.max(-50, v)));
    return [inside(((e.clientX - r.left) / r.width) * PAPER.w, PAPER.w), inside(((e.clientY - r.top) / r.height) * PAPER.h, PAPER.h)];
  };

  function ink() {
    const now = performance.now(), s = live.current;
    if (!s || s.tool === "fill" || now - inkAt.current < INK_EVERY) return;
    inkAt.current = now;
    session.ink(`${slot},${encodeStroke(summary(s))}`);
  }

  function down(e: Ptr) {
    if (e.button !== 0 && e.button !== 2) return;
    const p = at(e), other = e.button === 2;
    if (tool === "pick") return (other ? setBack : setFront)((paper.current ?? new Paper()).at(...p));
    if (tool === "zoom") return setZoom(other || zoom === 4 ? 1 : zoom * 2);
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: Stroke = { tool, color: (tool === "eraser") !== other ? back : front, width, points: [p] };
    if (tool === "fill") return void commit(stroke);
    live.current = stroke;
    later();
    ink();
  }
  function move(e: Ptr) {
    const p = at(e);
    setSpot(p[0] >= 0 && p[1] >= 0 && p[0] < PAPER.w && p[1] < PAPER.h ? `${p[0]},${p[1]}` : "");
    const s = live.current;
    if (!s) return;
    if (isShape(s.tool)) s.points = [s.points[0], p];
    else {
      const from = s.points[s.points.length - 1];
      if (Math.hypot(p[0] - from[0], p[1] - from[1]) < 2) return;
      s.points.push(p);
      if (isLong(s)) {
        live.current = { ...s, points: [p] };
        void commit(s);
      }
    }
    later();
    ink();
  }
  function up() {
    const s = live.current;
    live.current = null;
    // Os outros só deixam de ver o rascunho quando o traço de verdade já chegou.
    if (s) void commit(s).then(() => { if (!live.current) session.ink(null); });
  }
  function undo() {
    // Depois de um "Novo", o mesmo número pode ser de outra pessoa: só apaga se o traço ainda é o meu.
    for (let mineLast = mine.current.pop(); mineLast; mineLast = mine.current.pop()) {
      const now = strokes.current.get(mineLast.key);
      if (now && encodeStroke(now) === mineLast.code) return void backend.patch({ [`${path}/${mineLast.key}`]: null });
    }
  }
  const clear = () => { mine.current = []; void backend.patch({ [path]: null }); };
  const save = () => canvas.current?.toBlob((b) => b && download(tr("sem título.png", "untitled.png"), b));

  const sizes = tool === "brush" ? BRUSH : tool === "eraser" ? ERASER : tool === "spray" ? [5, 9, 13, 17] : isShape(tool as Tool) ? LINE : null;

  return (
    <div className="paint" tabIndex={-1} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo(); } }}>
      <MenuBar menus={[
        [tr("Arquivo", "File"), [{ label: tr("Novo", "New"), hint: "Ctrl+N", onPick: clear }, { label: tr("Salvar como…", "Save As…"), onPick: save }, "-", { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) }]],
        [tr("Editar", "Edit"), [{ label: tr("Desfazer o meu traço", "Undo my stroke"), hint: "Ctrl+Z", onPick: undo }]],
        [tr("Exibir", "View"), [{ label: tr("Zoom", "Zoom"), sub: ZOOMS.map((z) => ({ label: `${z * 100}%`, mark: zoom === z, onPick: () => setZoom(z) })) }]],
        [tr("Imagem", "Image"), [{ label: tr("Limpar imagem", "Clear Image"), hint: "Ctrl+Shft+N", onPick: clear }]],
        [tr("Cores", "Colors"), [{ label: tr("Editar cores…", "Edit Colors…"), off: true }]],
        [tr("Ajuda", "Help"), [{ label: tr("Sobre o Paint", "About Paint"), onPick: () => session.open("about") }]],
      ]} />
      <div className="work">
        <div className="tools" role="toolbar" aria-label={tr("Ferramentas", "Tools")}>
          <div className="kit">
            {TOOLS.map(([id, pick, name]) => (
              <button key={id} type="button" disabled={!pick} className={tool === pick ? "on" : ""} aria-pressed={tool === pick} title={pick ? name() : `${name()} (${tr("ainda não funciona", "not working yet")})`} aria-label={name()} onClick={() => pick && setTool(pick)}><PaintIcon name={id} /></button>
            ))}
          </div>
          <div className="options">
            {tool === "zoom" ? ZOOMS.map((z) => <button key={z} type="button" className={zoom === z ? "on" : ""} onClick={() => setZoom(z)}>{z}x</button>)
              : sizes?.map((w, i) => <button key={w} type="button" className={width === i ? "on" : ""} aria-pressed={width === i} aria-label={`${tr("Espessura", "Width")} ${w}`} onClick={() => setWidth(i)}><i className={tool} style={isShape(tool as Tool) ? { height: w } : { width: w, height: w }} /></button>)}
          </div>
        </div>
        <div className="sheet"><canvas ref={canvas} data-ground width={PAPER.w} height={PAPER.h} style={phone && zoom === 1 ? undefined : { width: PAPER.w * zoom }} data-tool={tool} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setSpot("")} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }} /></div>
      </div>
      <div className="palette">
        <span className="current"><i style={{ background: PALETTE[back] }} /><i style={{ background: PALETTE[front] }} /></span>
        <div>{PALETTE.map((c, i) => <button key={c} type="button" style={{ background: c }} data-color={i} aria-label={`${tr("Cor", "Color")} ${c}`} onClick={() => setFront(i)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setBack(i); }} />)}</div>
      </div>
      <div className="status"><span>{tr("Todos neste computador desenham na mesma folha.", "Everyone on this computer draws on the same page.")}</span><span className="spot">{spot}</span></div>
    </div>
  );
}
