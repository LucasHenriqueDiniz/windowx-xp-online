/** Desenhos das 16 ferramentas do Paint. Os originais não estavam no repositório, então estes são próprios, no mesmo tamanho. */
const ART: Record<string, React.ReactNode> = {
  freeselect: <path d="M3 9 6 3l4 3 4-3-1 6 2 4-6-1-5 2z" fill="none" stroke="#000" strokeDasharray="1.500 1.500" />,
  select: <path d="M2.500 3.500h11v9h-11z" fill="none" stroke="#000" strokeDasharray="2 1.500" />,
  eraser: <><path d="m1.500 11.500 7-7h6l-7 7z" fill="#ffe08a" stroke="#000" /><path d="M1.500 11.500h6v2.500h-6z" fill="#fff6d0" stroke="#000" /><path d="m7.500 14 7-7V4.500l-7 7z" fill="#e0b64a" stroke="#000" /></>,
  fill: <><path d="M3 8 8 3l5.500 5L8 13.500z" fill="#fff" stroke="#000" /><path d="M5 8h8.500L8 13.500 4 9z" fill="#4a7fe0" /><path d="M5 5V2.500a1.500 1.500 0 0 1 3 0V6" fill="none" stroke="#000" /><path d="M3 8c-2 1-2 3-1.500 5" fill="none" stroke="#1c49c0" strokeWidth="1.800" /></>,
  pick: <><path d="M2 14v-2l6-6 2 2-6 6z" fill="#fff" stroke="#000" /><path d="m7 5 4 4M9 6l2.500-3.500 2 2L10 7z" fill="#000" stroke="#000" /></>,
  zoom: <><circle cx="6.500" cy="6.500" r="4" fill="#cfe6ff" stroke="#000" /><path d="m9.500 9.500 4.500 4.500" stroke="#8a5a1c" strokeWidth="2.500" /></>,
  pencil: <><path d="m3 13 1-3.500L11 2.500 13.500 5l-7 7z" fill="#ffd84a" stroke="#000" /><path d="m3 13 1-3.500L6.500 12z" fill="#000" /></>,
  brush: <><path d="M7 1h2v7H7z" fill="#c9882f" stroke="#000" strokeWidth=".6" /><path d="M5.500 8h5v2h-5z" fill="#c8c8c8" stroke="#000" strokeWidth=".6" /><path d="M5.500 10h5c0 3-1.500 3-2.500 5-1-2-2.500-2-2.500-5z" fill="#2a2a2a" /></>,
  spray: <><path d="M7 6h5v9H7z" fill="#5aa0f0" stroke="#000" /><path d="M8 3h3v3H8z" fill="#ddd" stroke="#000" /><path d="M5 3h1M3 2h1M3 4h1M1 3h1M5 5h1M1 5h1" stroke="#000" /></>,
  text: <path d="M8 2 3.500 14M8 2l4.500 12M5.200 9.500h5.600M2 14h3.500M10.500 14H14" fill="none" stroke="#000" strokeWidth="1.400" />,
  line: <path d="m2 3 12 10" stroke="#000" strokeWidth="1.400" />,
  curve: <path d="M2 12C5 0 9 16 14 4" fill="none" stroke="#000" strokeWidth="1.400" />,
  rect: <path d="M1.500 3.500h13v9h-13z" fill="none" stroke="#000" />,
  polygon: <path d="M2 13V3h5l2 5 5-4v9z" fill="none" stroke="#000" />,
  oval: <ellipse cx="8" cy="8" rx="6.500" ry="4.500" fill="none" stroke="#000" />,
  round: <rect x="1.500" y="3.500" width="13" height="9" rx="3" fill="none" stroke="#000" />,
};

export const PaintIcon = ({ name }: { name: string }) => <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>{ART[name]}</svg>;
