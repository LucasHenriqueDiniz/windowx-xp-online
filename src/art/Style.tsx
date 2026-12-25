import { ORIGINAL, xp } from "./mode";

const cursor = (name: string, x = 10, y = 10, fallback = "default") => `url(${xp(`cursor/${name}.png`)}) ${x} ${y}, ${fallback}`;

const CSS = `
@font-face { font-family: "XP Tahoma"; font-weight: 400; src: local("Tahoma"), url(${xp("font/tahoma.woff2")}) format("woff2"); }
@font-face { font-family: "XP Tahoma"; font-weight: 700; src: local("Tahoma Bold"), local("Tahoma-Bold"), url(${xp("font/tahoma-bold.woff2")}) format("woff2"); }
:root {
  --ui: "XP Tahoma", Tahoma, Verdana, "Segoe UI", system-ui, sans-serif;
  --c-arrow: ${cursor("arrow")}; --c-link: ${cursor("link", 10, 10, "pointer")}; --c-text: ${cursor("ibeam", 6, 10, "text")};
  --c-wait: ${cursor("busy", 10, 10, "wait")}; --c-busy: ${cursor("wait", 10, 10, "progress")}; --c-cross: ${cursor("cross", 15, 15, "crosshair")};
  --c-pen: ${cursor("pen", 4, 4, "crosshair")}; --c-ns: ${cursor("size4", 10, 10, "ns-resize")}; --c-ew: ${cursor("size3", 10, 10, "ew-resize")};
  --c-nwse: ${cursor("size2", 10, 10, "nwse-resize")}; --c-nesw: ${cursor("size1", 10, 10, "nesw-resize")};
}`;

/** Letra e ponteiros do XP. O endereço depende de onde o site está, por isso não mora no CSS. */
export const ArtStyle = () => (ORIGINAL ? <style>{CSS}</style> : null);
