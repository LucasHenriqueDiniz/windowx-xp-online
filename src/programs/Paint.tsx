"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent as Ptr } from "react";
import type { Win } from "@/desktop/windows";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useAppData, useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import { download } from "./Notepad";
import { decodeStroke, drawStroke, encodeStroke, isLong, isShape, MAX_STROKES, PAPER, strokeKey, type Stroke, type Tool } from "./strokes";

const COLORS = ["#000000", "#7f7f7f", "#880015", "#ed1c24", "#ff7f27", "#fff200", "#22b14c", "#00a2e8", "#3f48cc", "#a349a4", "#ffffff", "#c3c3c3", "#b97a57", "#ffaec9", "#ffc90e", "#efe4b0", "#b5e61d", "#99d9ea", "#7092be", "#c8bfe7"];
const WIDTHS = [2, 4, 7, 12];

const TOOLS: [Tool, () => string, React.ReactNode][] = [
  ["pencil", () => tr("Lápis", "Pencil"), <path key="0" d="m3 21 2-6L16 4l4 4L9 19z M14 6l4 4" />],
  ["brush", () => tr("Pincel", "Brush"), <path key="1" d="M20 3 10 13l2 2L22 5z M10 13c-4 0-3 5-7 7 5 2 10 0 9-5z" />],
  ["eraser", () => tr("Borracha", "Eraser"), <path key="2" d="m4 15 9-10 7 6-9 10H7z M8 10l7 7" />],
  ["line", () => tr("Linha", "Line"), <path key="3" d="M4 20 20 4" />],
  ["rect", () => tr("Retângulo", "Rectangle"), <path key="4" d="M4 6h16v12H4z" />],
  ["oval", () => tr("Elipse", "Ellipse"), <ellipse key="5" cx="12" cy="12" rx="9" ry="6.500" />],
];

export default function Paint({ win }: { win: Win }) {
  const { session } = useShell();
  const { backend, base } = useAppData(win);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef(new Map<string, Stroke>());
  const mine = useRef<{ key: string; code: string }[]>([]);
  const live = useRef<Stroke | null>(null);
  const path = `${base}/strokes`;

  const repaint = useCallback(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, PAPER.w, PAPER.h);
    for (const k of [...strokes.current.keys()].sort()) drawStroke(g, strokes.current.get(k)!);
    if (live.current) drawStroke(g, live.current);
  }, []);

  useEffect(() => {
    let frame = 0;
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(repaint); };
    const all = strokes.current;
    later();
    const stop = backend.watchChildren(path, {
      set: (k, v) => { const s = decodeStroke(v); if (s) all.set(k, s); later(); },
      remove: (k) => { all.delete(k); later(); },
    });
    return () => { stop(); cancelAnimationFrame(frame); all.clear(); };
  }, [backend, path, repaint]);

  async function commit(stroke: Stroke) {
    // O próximo número pode ter sido usado por outra pessoa: tenta os seguintes.
    let n = Math.max(-1, ...[...strokes.current.keys()].map(Number)) + 1;
    for (let tries = 0; tries < 8 && n < MAX_STROKES; tries++, n++) {
      const key = strokeKey(n);
      if (strokes.current.has(key)) continue;
      strokes.current.set(key, stroke);
      const code = encodeStroke(stroke);
      if (await backend.claim(`${path}/${key}`, code)) {
        mine.current.push({ key, code });
        return;
      }
      if (strokes.current.get(key) === stroke) strokes.current.delete(key);
    }
    repaint();
    if (n >= MAX_STROKES) {
      play("error");
      session.tell(tr("A folha encheu", "The page is full"), tr("Salve o desenho e comece outra em Arquivo, Novo.", "Save the drawing and start another in File, New."), "paint");
    }
  }

  const at = (e: Ptr): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    const inside = (v: number, max: number) => Math.min(max + 50, Math.max(-50, v));
    return [inside(((e.clientX - r.left) / r.width) * PAPER.w, PAPER.w), inside(((e.clientY - r.top) / r.height) * PAPER.h, PAPER.h)];
  };

  function down(e: Ptr) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = { tool, color, width, points: [at(e)] };
    repaint();
  }
  function move(e: Ptr) {
    const s = live.current;
    if (!s) return;
    const p = at(e);
    if (isShape(s.tool)) s.points = [s.points[0], p];
    else {
      const last = s.points[s.points.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2) return;
      s.points.push(p);
      if (isLong(s)) {
        live.current = { ...s, points: [p] };
        void commit(s);
      }
    }
    repaint();
  }
  function up() {
    const s = live.current;
    live.current = null;
    if (s) void commit(s);
  }
  function undo() {
    // Depois de um "Novo", o mesmo número pode ser de outra pessoa: só apaga se o traço ainda é o meu.
    for (let last = mine.current.pop(); last; last = mine.current.pop()) {
      const now = strokes.current.get(last.key);
      if (now && encodeStroke(now) === last.code) return void backend.patch({ [`${path}/${last.key}`]: null });
    }
  }
  const clear = () => { mine.current = []; void backend.patch({ [path]: null }); play("trash"); };
  const save = () => canvas.current?.toBlob((b) => b && download(tr("meu desenho.png", "my drawing.png"), b));

  return (
    <div className="paint" tabIndex={-1} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo(); } }}>
      <MenuBar menus={[
        [tr("Arquivo", "File"), [{ label: tr("Novo", "New"), onPick: clear }, { label: tr("Salvar imagem", "Save picture"), onPick: save }, "-", { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) }]],
        [tr("Editar", "Edit"), [{ label: tr("Desfazer meu traço", "Undo my stroke"), hint: "Ctrl+Z", onPick: undo }]],
      ]} />
      <div className="work">
        <div className="tools" role="toolbar" aria-label={tr("Ferramentas", "Tools")}>
          {TOOLS.map(([id, name, icon]) => (
            <button key={id} type="button" className={tool === id ? "on" : ""} aria-pressed={tool === id} title={name()} aria-label={name()} onClick={() => setTool(id)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round" strokeLinecap="round" aria-hidden>{icon}</svg>
            </button>
          ))}
          <div className="widths">
            {WIDTHS.map((w) => <button key={w} type="button" className={width === w ? "on" : ""} aria-pressed={width === w} aria-label={`${tr("Grossura", "Width")} ${w}`} onClick={() => setWidth(w)}><i style={{ height: Math.min(10, w) }} /></button>)}
          </div>
        </div>
        <div className="sheet"><canvas ref={canvas} width={PAPER.w} height={PAPER.h} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} /></div>
      </div>
      <div className="palette">
        <span className="current" style={{ background: color }} />
        <div>{COLORS.map((c) => <button key={c} type="button" style={{ background: c }} className={color === c ? "on" : ""} aria-label={`${tr("Cor", "Color")} ${c}`} onClick={() => setColor(c)} />)}</div>
      </div>
      <div className="status"><span>{win.mine ? tr("Só você vê", "Only you see this") : tr("Todos na sala desenham aqui", "Everyone in the room draws here")}</span></div>
    </div>
  );
}
