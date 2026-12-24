/** Um traço do Paint vira um texto curto: "ferramenta,cor,grossura,x1,y1,x2,y2,…". */
export type Tool = "pencil" | "brush" | "eraser" | "line" | "rect" | "oval";

const CODE: Record<Tool, string> = { pencil: "p", brush: "b", eraser: "e", line: "l", rect: "r", oval: "o" };
const TOOL = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k])) as Record<string, Tool>;

export const PAPER = { w: 640, h: 400 };
export const MAX_STROKES = 600;
/** As regras do banco aceitam até 1000 letras por traço. */
const MAX_POINTS = 95;

export interface Stroke {
  tool: Tool;
  color: string;
  width: number;
  points: [number, number][];
}

export const isShape = (tool: Tool) => tool === "line" || tool === "rect" || tool === "oval";

export const encodeStroke = (s: Stroke) =>
  [CODE[s.tool], s.color.replace("#", ""), s.width, ...s.points.flat().map((n) => Math.round(n))].join(",");

export function decodeStroke(raw: unknown): Stroke | null {
  if (typeof raw !== "string") return null;
  const [code, color, width, ...rest] = raw.split(",");
  const tool = TOOL[code];
  const w = Number(width);
  if (!tool || !/^[0-9a-f]{6}$/.test(color ?? "") || !(w > 0 && w <= 60)) return null;
  const points: [number, number][] = [];
  for (let i = 0; i + 1 < rest.length; i += 2) {
    const x = Number(rest[i]), y = Number(rest[i + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    points.push([x, y]);
  }
  return points.length ? { tool, color: `#${color}`, width: w, points } : null;
}

export const isLong = (s: Stroke) => s.points.length >= MAX_POINTS;

export const strokeKey = (n: number) => String(n).padStart(3, "0");

export function drawStroke(g: CanvasRenderingContext2D, s: Stroke) {
  g.strokeStyle = s.tool === "eraser" ? "#ffffff" : s.color;
  g.fillStyle = g.strokeStyle;
  g.lineWidth = s.tool === "pencil" ? s.width : s.tool === "brush" ? s.width * 2.5 : s.tool === "eraser" ? s.width * 4 : s.width;
  g.lineCap = "round";
  g.lineJoin = "round";
  const [a] = s.points;
  const b = s.points[s.points.length - 1];
  g.beginPath();
  if (s.tool === "rect") g.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  else if (s.tool === "oval") g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2);
  else {
    g.moveTo(...a);
    if (s.points.length === 1) g.lineTo(a[0] + 0.01, a[1]);
    else if (s.tool === "line") g.lineTo(...b);
    else for (const p of s.points) g.lineTo(...p);
  }
  g.stroke();
}
