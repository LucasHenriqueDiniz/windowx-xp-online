/**
 * Um traço do Paint vira um texto só de números: "ferramenta,cor,grossura,x1,y1,x2,y2,…".
 * Só números, para que ninguém consiga mandar texto escondido num traço.
 */
export const TOOLS = ["pencil", "brush", "eraser", "line", "rect", "oval", "fill", "spray", "round"] as const;
export type Tool = (typeof TOOLS)[number];

/** As 28 cores do Paint do XP, na ordem da paleta: primeiro a fila de cima. */
export const PALETTE = [
  "#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080", "#800080", "#808040", "#004040", "#0080ff", "#004080", "#4000ff", "#804000",
  "#ffffff", "#c0c0c0", "#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ffff80", "#00ff80", "#80ffff", "#8080ff", "#ff0080", "#ff8040",
];
export const WHITE = 14;

export const PAPER = { w: 640, h: 400 };
export const MAX_STROKES = 1000;
/** As regras do banco aceitam até 900 letras por traço. */
const MAX_POINTS = 95;

export interface Stroke {
  tool: Tool;
  color: number;
  /** De 0 a 3: a posição na caixinha de grossuras. */
  width: number;
  points: [number, number][];
}

export const isShape = (tool: Tool) => tool === "line" || tool === "rect" || tool === "oval" || tool === "round";
export const isLong = (s: Stroke) => s.points.length >= MAX_POINTS;
export const strokeKey = (n: number) => String(n).padStart(3, "0");

export const encodeStroke = (s: Stroke) => [TOOLS.indexOf(s.tool), s.color, s.width, ...s.points.flat().map((n) => Math.round(n))].join(",");

export function decodeStroke(raw: unknown): Stroke | null {
  if (typeof raw !== "string" || raw.length > 1000) return null;
  const [tool, color, width, ...rest] = raw.split(",").map(Number);
  if (!TOOLS[tool] || !PALETTE[color] || !(width >= 0 && width <= 3 && width % 1 === 0)) return null;
  const points: [number, number][] = [];
  for (let i = 0; i + 1 < rest.length; i += 2) {
    const x = rest[i], y = rest[i + 1];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 2000 || Math.abs(y) > 2000) return null;
    points.push([x, y]);
  }
  return points.length ? { tool: TOOLS[tool], color, width, points } : null;
}

type Plot = (x: number, y: number) => void;

/** Reta ponto a ponto, sem suavizar, como o Paint fazia. */
function walk([x0, y0]: [number, number], [x1, y1]: [number, number], visit: Plot) {
  let x = Math.round(x0), y = Math.round(y0);
  const ex = Math.round(x1), ey = Math.round(y1);
  const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    visit(x, y);
    if (x === ex && y === ey) return;
    const twice = 2 * err;
    if (twice >= dy) { err += dy; x += sx; }
    if (twice <= dx) { err += dx; y += sy; }
  }
}

const square = (size: number, plot: Plot): Plot => (cx, cy) => {
  const from = -Math.floor(size / 2);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) plot(cx + from + x, cy + from + y);
};
const disc = (size: number, plot: Plot): Plot => (cx, cy) => {
  const r = size / 2, from = -Math.floor(r), c = (size - 1) / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if ((x - c) ** 2 + (y - c) ** 2 <= r * r) plot(cx + from + x, cy + from + y);
};

export const LINE = [1, 2, 3, 5];
export const BRUSH = [2, 4, 7, 11];
export const ERASER = [4, 6, 8, 10];
export const SPRAY = [5, 9, 14, 20];

/** Risca o traço, ponto a ponto. "fill" não passa por aqui: ele precisa ver o que já está no papel. */
export function trace(s: Stroke, plot: Plot) {
  const { tool, points } = s;
  const a = points[0], b = points[points.length - 1];
  const pen = tool === "brush" ? disc(BRUSH[s.width], plot) : tool === "eraser" ? square(ERASER[s.width], plot) : tool === "pencil" ? plot : square(LINE[s.width], plot);
  if (tool === "spray") {
    // Os pinguinhos saem da posição, então caem iguais na tela de todo mundo.
    const r = SPRAY[s.width];
    points.forEach(([x, y], i) => {
      let seed = (Math.round(x) * 73856093) ^ (Math.round(y) * 19349663) ^ (i * 83492791);
      for (let k = 0; k < 12; k++) {
        seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
        const angle = (seed % 6283) / 1000, far = r * Math.sqrt(((seed >> 8) % 1000) / 1000);
        plot(Math.round(x + Math.cos(angle) * far), Math.round(y + Math.sin(angle) * far));
      }
    });
  } else if (tool === "rect" || tool === "round") {
    const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
    const c = tool === "round" ? Math.min(8, (x1 - x0) / 2, (y1 - y0) / 2) : 0;
    walk([x0 + c, y0], [x1 - c, y0], pen); walk([x0 + c, y1], [x1 - c, y1], pen);
    walk([x0, y0 + c], [x0, y1 - c], pen); walk([x1, y0 + c], [x1, y1 - c], pen);
    if (c) for (let t = 0; t <= 8; t++) {
      const k = (t / 8) * Math.PI / 2, dx = c - Math.cos(k) * c, dy = c - Math.sin(k) * c;
      for (const [x, y] of [[x0 + dx, y0 + dy], [x1 - dx, y0 + dy], [x0 + dx, y1 - dy], [x1 - dx, y1 - dy]]) pen(Math.round(x), Math.round(y));
    }
  } else if (tool === "oval") {
    const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2;
    const steps = Math.min(720, Math.max(12, Math.ceil((rx + ry) * 2)));
    let last: [number, number] = [cx + rx, cy];
    for (let i = 1; i <= steps; i++) {
      const k = (i / steps) * Math.PI * 2, next: [number, number] = [cx + Math.cos(k) * rx, cy + Math.sin(k) * ry];
      walk(last, next, pen);
      last = next;
    }
  } else if (tool === "line" || points.length === 1) walk(a, b, pen);
  else for (let i = 1; i < points.length; i++) walk(points[i - 1], points[i], pen);
}

/** A folha: uma cor da paleta por ponto. Mesmos traços na mesma ordem dão o mesmo desenho em qualquer navegador. */
export class Paper {
  readonly dots = new Uint8Array(PAPER.w * PAPER.h).fill(WHITE);

  clear() {
    this.dots.fill(WHITE);
  }

  at(x: number, y: number) {
    return this.dots[Math.round(y) * PAPER.w + Math.round(x)] ?? WHITE;
  }

  apply(s: Stroke) {
    if (s.tool === "fill") return this.fill(Math.round(s.points[0][0]), Math.round(s.points[0][1]), s.color);
    const { color } = s;
    trace(s, (x, y) => {
      if (x >= 0 && y >= 0 && x < PAPER.w && y < PAPER.h) this.dots[y * PAPER.w + x] = color;
    });
  }

  private fill(x: number, y: number, color: number) {
    const { w, h } = PAPER;
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const from = this.dots[y * w + x];
    if (from === color) return;
    const queue = [[x, y]];
    while (queue.length) {
      const [px, py] = queue.pop()!;
      if (this.dots[py * w + px] !== from) continue;
      let left = px, right = px;
      while (left > 0 && this.dots[py * w + left - 1] === from) left--;
      while (right < w - 1 && this.dots[py * w + right + 1] === from) right++;
      this.dots.fill(color, py * w + left, py * w + right + 1);
      for (const ny of [py - 1, py + 1]) {
        if (ny < 0 || ny >= h) continue;
        for (let i = left; i <= right; i++) {
          if (this.dots[ny * w + i] === from && (i === left || this.dots[ny * w + i - 1] !== from)) queue.push([i, ny]);
        }
      }
    }
  }
}

const COLORS32 = new Uint32Array(PALETTE.map((c) => {
  const n = parseInt(c.slice(1), 16);
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}));

export function paintTo(g: CanvasRenderingContext2D, paper: Paper) {
  const image = g.createImageData(PAPER.w, PAPER.h);
  const out = new Uint32Array(image.data.buffer);
  for (let i = 0; i < out.length; i++) out[i] = COLORS32[paper.dots[i]];
  g.putImageData(image, 0, 0);
}
