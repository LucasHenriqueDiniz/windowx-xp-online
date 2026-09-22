export const XP_CURSORS = {
  Arrow: { path: "/cursors/default_arrow.cur", hotspot: "default" },
  Help: { path: "/cursors/default_helpsel.cur", hotspot: "help" },
  AppStarting: { path: "/cursors/default_wait.cur", hotspot: "progress" },
  Wait: { path: "/cursors/default_busy.cur", hotspot: "wait" },
  Crosshair: { path: "/cursors/cross.cur", hotspot: "crosshair" },
  IBeam: { path: "/cursors/default_ibeam.cur", hotspot: "text" },
  NWPen: { path: "/cursors/default_pen.cur", hotspot: "pointer" },
  No: { path: "/cursors/default_no.cur", hotspot: "not-allowed" },
  SizeNS: { path: "/cursors/default_size4.cur", hotspot: "ns-resize" },
  SizeWE: { path: "/cursors/default_size3.cur", hotspot: "ew-resize" },
  SizeNWSE: { path: "/cursors/default_size2.cur", hotspot: "nwse-resize" },
  SizeNESW: { path: "/cursors/default_size1.cur", hotspot: "nesw-resize" },
  SizeAll: { path: "/cursors/default_move.cur", hotspot: "move" },
  UpArrow: { path: "/cursors/default_up.cur", hotspot: "default" },
  Hand: { path: "/cursors/default_link.cur", hotspot: "pointer" },
  Pin: { path: "/cursors/pin.cur", hotspot: "pointer" },
  Person: { path: "/cursors/person.cur", hotspot: "pointer" },
} as const;

export type XpCursorName = keyof typeof XP_CURSORS;

export const XP_RESIZE_CURSORS = {
  n: "SizeNS",
  s: "SizeNS",
  e: "SizeWE",
  w: "SizeWE",
  nw: "SizeNWSE",
  se: "SizeNWSE",
  ne: "SizeNESW",
  sw: "SizeNESW",
} as const satisfies Record<string, XpCursorName>;

export type ResizeCursorDirection = keyof typeof XP_RESIZE_CURSORS;

export function getXpCursorCssValue(name: XpCursorName) {
  const cursor = XP_CURSORS[name];
  return `url("${cursor.path}"), ${cursor.hotspot}`;
}

export function getResizeCursorCssValue(direction: ResizeCursorDirection) {
  return getXpCursorCssValue(XP_RESIZE_CURSORS[direction]);
}
