import { memo } from "react";

/*
 * Todos os desenhos do sistema, em 48x48, feitos para este projeto (Apache-2.0).
 * Ficam uma vez só na página; <Icon> aponta para cá.
 */
const grad = (id: string, stops: [string, string][], x2 = 0, y2 = 1) => (
  <linearGradient key={id} id={id} x1="0" y1="0" x2={x2} y2={y2}>
    {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
  </linearGradient>
);

function SpriteBase() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        {grad("g-blue", [["0", "#9cc7ff"], [".5", "#3f82ea"], ["1", "#1b4cb8"]])}
        {grad("g-screen", [["0", "#6fb4ff"], [".55", "#2a6fe0"], ["1", "#0d3d9c"]])}
        {grad("g-case", [["0", "#fffdf2"], [".6", "#ddd8c3"], ["1", "#aaa48c"]])}
        {grad("g-folder", [["0", "#fff1a8"], [".5", "#fbd25a"], ["1", "#e0a01d"]])}
        {grad("g-folder2", [["0", "#fff8cf"], ["1", "#f7c948"]])}
        {grad("g-paper", [["0", "#ffffff"], ["1", "#dfe9f8"]], 1, 1)}
        {grad("g-green", [["0", "#b6f08c"], [".5", "#54b532"], ["1", "#24791a"]])}
        {grad("g-red", [["0", "#ff9f8a"], [".5", "#e2412b"], ["1", "#98180d"]])}
        {grad("g-yellow", [["0", "#fff3a0"], [".5", "#ffc928"], ["1", "#d98a05"]])}
        {grad("g-orange", [["0", "#ffcf90"], [".5", "#f58a1f"], ["1", "#b9540a"]])}
        {grad("g-steel", [["0", "#f4f6fa"], [".5", "#b4bccb"], ["1", "#747f95"]])}
        {grad("g-dark", [["0", "#5a6070"], ["1", "#14161d"]])}
        {grad("g-glass", [["0", "#ffffff"], ["1", "#9ed2ee"]])}
        {grad("g-wood", [["0", "#f3c98b"], ["1", "#a8672a"]])}

        {/* Marca: quatro ponteiros de mouse em roda */}
        <symbol id="i-logo" viewBox="0 0 48 48">
          <g stroke="#fff" strokeWidth="1.6" strokeLinejoin="round">
            <path id="ptr" d="M22 22 4.5 15.5 11.3 13 7.5 6.6 11 4.5 14.7 11 19.4 5.8z" fill="url(#g-red)" />
            <path d="M22 22 4.5 15.5 11.3 13 7.5 6.6 11 4.5 14.7 11 19.4 5.8z" fill="url(#g-green)" transform="rotate(90 24 24)" />
            <path d="M22 22 4.5 15.5 11.3 13 7.5 6.6 11 4.5 14.7 11 19.4 5.8z" fill="url(#g-yellow)" transform="rotate(180 24 24)" />
            <path d="M22 22 4.5 15.5 11.3 13 7.5 6.6 11 4.5 14.7 11 19.4 5.8z" fill="url(#g-blue)" transform="rotate(270 24 24)" />
          </g>
        </symbol>

        <symbol id="i-computer" viewBox="0 0 48 48">
          <rect x="5" y="4" width="32" height="26" rx="3" fill="url(#g-case)" stroke="#7d7862" />
          <rect x="8.5" y="7.5" width="25" height="18" rx="1.5" fill="url(#g-screen)" stroke="#123a86" />
          <path d="M9 8h24v6C24 14 17 17 9 22z" fill="#fff" opacity=".28" />
          <path d="M16 30h10l2 5H14z" fill="#b9b39b" /><rect x="10" y="34.5" width="22" height="3.5" rx="1.7" fill="url(#g-case)" stroke="#7d7862" />
          <rect x="33" y="12" width="11" height="30" rx="2" fill="url(#g-case)" stroke="#7d7862" />
          <path d="M35.5 16h6M35.5 19.5h6" stroke="#8d876f" strokeWidth="1.4" /><circle cx="38.5" cy="36" r="2" fill="#5fd23a" stroke="#2d7a18" />
          <path d="M4 40h26l2 4H2z" fill="url(#g-case)" stroke="#7d7862" /><path d="M7 41.8h20" stroke="#8d876f" strokeDasharray="2 1" />
        </symbol>

        <symbol id="i-folder" viewBox="0 0 48 48">
          <path d="M4 12c0-2 1-3 3-3h11l4 4h19c2 0 3 1 3 3v22c0 2-1 3-3 3H7c-2 0-3-1-3-3z" fill="url(#g-folder)" stroke="#a87310" />
          <path d="M9 14h28v10H9z" fill="#fff" stroke="#c9c3a4" />
          <path d="M3.5 20c0-1.5 1-2.5 2.500-2.500h36c1.500 0 2.500 1 2.300 2.500l-2 18c-.2 2-1.300 3-3 3H8.500c-1.700 0-2.800-1-3-3z" fill="url(#g-folder2)" stroke="#a87310" />
          <path d="M6 20.500h36" stroke="#fff" opacity=".8" />
        </symbol>

        <symbol id="i-notepad" viewBox="0 0 48 48">
          <path d="M9 8h27l4 32H12z" fill="#7fa7da" stroke="#34588c" /><path d="M8 7h27l3 32H11z" fill="url(#g-paper)" stroke="#4a6fa5" />
          <path d="M12.500 16h21M13 21h21M13.500 26h21M14 31h21" stroke="#8fb0dd" strokeWidth="1.300" />
          <path d="M11 4v7M16 4v7M21 4v7M26 4v7M31 4v7" stroke="#5a6272" strokeWidth="2.200" strokeLinecap="round" />
          <path d="M42 15 28 35l-2.500 6 5.500-3.500 14-20z" fill="url(#g-yellow)" stroke="#8d5a06" /><path d="m42 15 3 2.500 1.500-2c.6-1-1.800-3-2.700-2.200z" fill="#f08a8a" stroke="#8d2a2a" /><path d="m25.500 41 1.200-3 1.800 1.200z" fill="#222" />
        </symbol>

        <symbol id="i-paint" viewBox="0 0 48 48">
          <path d="M24 7C12 7 3 14 3 24c0 8 6 12 11 12 4 0 3-4 6-5 4-1 5 3 4 6-1 4 2 6 6 5 9-2 15-9 15-18C45 14 36 7 24 7z" fill="url(#g-wood)" stroke="#7a4715" />
          <path d="M24 9C14 9 6 15 5 22c6-8 26-14 37-4C38 12 32 9 24 9z" fill="#fff" opacity=".35" />
          <circle cx="13" cy="22" r="3.600" fill="url(#g-red)" /><circle cx="20" cy="15" r="3.600" fill="url(#g-yellow)" /><circle cx="30" cy="14.500" r="3.600" fill="url(#g-green)" /><circle cx="38" cy="21" r="3.600" fill="url(#g-blue)" />
          <path d="M44 3 27 23l3 3L46 6c1-2-1-4-2-3z" fill="url(#g-orange)" stroke="#7a3a05" /><path d="m27 23-3 3 3 3 3-3z" fill="url(#g-steel)" stroke="#555" /><path d="M24 26c-4 1-4 5-8 7 4 2 10 1 11-4z" fill="#2b5fd9" stroke="#163a8c" />
        </symbol>

        <symbol id="i-calc" viewBox="0 0 48 48">
          <rect x="9" y="3" width="30" height="42" rx="4" fill="url(#g-blue)" stroke="#173f94" /><rect x="10.500" y="4.500" width="27" height="39" rx="3" fill="none" stroke="#fff" opacity=".45" />
          <rect x="13" y="8" width="22" height="9" rx="1.500" fill="#d9f0c8" stroke="#44663a" /><path d="M28 10.500v4M32 10.500v4M24 10.500v4" stroke="#27401f" strokeWidth="1.600" />
          {[0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((r) => <rect key={`${c}${r}`} x={13 + c * 5.800} y={21 + r * 5.500} width="4.400" height="4" rx="1" fill={c === 3 ? "url(#g-orange)" : "#fff"} stroke="#2b4f94" strokeWidth=".6" />))}
        </symbol>

        <symbol id="i-mines" viewBox="0 0 48 48">
          <path d="M24 3v42M3 24h42M9 9l30 30M39 9 9 39" stroke="#20242e" strokeWidth="3.600" strokeLinecap="round" />
          <circle cx="24" cy="24" r="14.500" fill="url(#g-dark)" stroke="#05060a" /><ellipse cx="19" cy="17.500" rx="5" ry="3.600" fill="#fff" opacity=".75" transform="rotate(-35 19 17.500)" />
          <path d="M33 45V27" stroke="#6b4a1c" strokeWidth="2.200" /><path d="m34 27 11 5-11 6z" fill="url(#g-red)" stroke="#7c1409" /><path d="M28 45h11" stroke="#6b4a1c" strokeWidth="3" strokeLinecap="round" />
        </symbol>

        <symbol id="i-messenger" viewBox="0 0 48 48">
          <g stroke="#14591b"><circle cx="17" cy="14" r="7.500" fill="url(#g-green)" /><path d="M4 42c0-12 5-19 13-19s13 7 13 19c-7 3-19 3-26 0z" fill="url(#g-green)" /></g>
          <g stroke="#173f94"><circle cx="33" cy="17" r="6.800" fill="url(#g-blue)" /><path d="M21 44c0-11 4.500-18 12-18s12 7 12 18c-6 2.500-18 2.500-24 0z" fill="url(#g-blue)" /></g>
          <ellipse cx="15" cy="11.500" rx="3" ry="2.200" fill="#fff" opacity=".65" /><ellipse cx="31" cy="14.500" rx="2.800" ry="2" fill="#fff" opacity=".65" /><path d="M8 34c1-5 3-8 6-9M25 37c1-5 2.500-7.500 5-8.500" stroke="#fff" opacity=".6" strokeWidth="1.800" fill="none" strokeLinecap="round" />
        </symbol>

        <symbol id="i-browser" viewBox="0 0 48 48">
          <circle cx="23" cy="24" r="18" fill="url(#g-screen)" stroke="#0c3380" />
          <path d="M13 11c5-3 9-2 11 1s-3 4-3 7-5 2-6 5-6 1-8-1c0-5 2-9 6-12zM27 21c4-2 9-1 13 1 1 6-2 12-7 15-3-1-1-5-4-7s-5-7-2-9zM15 31c3 0 6 2 6 5s-1 4-2 5c-4-1-7-3-9-6 1-3 3-4 5-4z" fill="url(#g-green)" stroke="#1f6a16" strokeWidth=".7" />
          <ellipse cx="16.500" cy="14" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 16.500 14)" />
          <path d="M3 33C-1 41 9 41 25 32S50 9 44 7c-2-1-6 1-10 4 4-2 7-2 7 0 0 5-11 13-20 18S5 36 3 33z" fill="url(#g-yellow)" stroke="#a36a05" strokeWidth=".8" />
        </symbol>

        <symbol id="i-player" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20.500" fill="url(#g-steel)" stroke="#4c566b" /><circle cx="24" cy="24" r="16" fill="url(#g-blue)" stroke="#173f94" />
          <path d="M10 20a15 15 0 0 1 28 0c-8-5-20-5-28 0z" fill="#fff" opacity=".4" />
          <path d="M20 33V16l13-3v16" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinejoin="round" /><ellipse cx="17" cy="33" rx="4" ry="3.200" fill="#fff" /><ellipse cx="30" cy="29.500" rx="4" ry="3.200" fill="#fff" />
        </symbol>

        <symbol id="i-display" viewBox="0 0 48 48">
          <rect x="4" y="5" width="40" height="30" rx="3" fill="url(#g-case)" stroke="#7d7862" /><rect x="8" y="9" width="32" height="21" fill="#8fd0ff" stroke="#123a86" />
          <path d="M8 30v-6c8-7 16-6 32-1v7z" fill="url(#g-green)" /><circle cx="33" cy="14.500" r="3" fill="#fff3a0" /><path d="M17 35h14l3 7H14z" fill="url(#g-case)" stroke="#7d7862" /><path d="M42 20 28 38l-3 6 6-3 14-18z" fill="url(#g-orange)" stroke="#7a3a05" />
        </symbol>

        <symbol id="i-tasks" viewBox="0 0 48 48">
          <rect x="4" y="6" width="40" height="30" rx="3" fill="url(#g-case)" stroke="#7d7862" /><rect x="8" y="10" width="32" height="21" fill="#04260b" stroke="#111" />
          <path d="M8 17h32M8 24h32M16 10v21M24 10v21M32 10v21" stroke="#0f6a26" strokeWidth=".8" /><path d="m8 27 6-2 4-9 4 11 5-6 4 3 4-8 5 4" fill="none" stroke="#5dff6e" strokeWidth="1.800" strokeLinejoin="round" /><path d="M14 36h20l3 6H11z" fill="url(#g-case)" stroke="#7d7862" />
        </symbol>

        <symbol id="i-cmd" viewBox="0 0 48 48">
          <rect x="3" y="7" width="42" height="34" rx="2.500" fill="#0b0b0b" stroke="#5a6070" /><path d="M3 9.500C3 8 4 7 5.500 7h37C44 7 45 8 45 9.500V14H3z" fill="url(#g-blue)" /><circle cx="40.500" cy="10.500" r="1.700" fill="#ff8d7b" />
          <path d="m9 20 6 5-6 5" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 31h11" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
        </symbol>

        <symbol id="i-run" viewBox="0 0 48 48">
          <rect x="4" y="9" width="33" height="27" rx="2.500" fill="url(#g-paper)" stroke="#4a6fa5" /><path d="M4 12c0-2 1-3 2.500-3h28C36 9 37 10 37 12v4H4z" fill="url(#g-blue)" /><path d="M9 21h20M9 26h15" stroke="#8fb0dd" strokeWidth="1.800" />
          <circle cx="34" cy="33" r="11" fill="url(#g-green)" stroke="#14591b" /><path d="m30.500 27 9 6-9 6z" fill="#fff" />
        </symbol>

        <symbol id="i-bin" viewBox="0 0 48 48">
          <path d="M9 13h30l-4 30c-6 2-16 2-22 0z" fill="url(#g-glass)" stroke="#4e88a8" /><ellipse cx="24" cy="13" rx="15.500" ry="4.500" fill="#e8f6fd" stroke="#4e88a8" /><ellipse cx="24" cy="13.500" rx="12" ry="2.800" fill="#7fb2ca" />
          <path d="M14 20l2 21M34 20l-2 21" stroke="#fff" opacity=".7" strokeWidth="1.500" /><path d="M20 26a5 5 0 0 1 8-1l1.500-1.500.5 5h-5l1.400-1.400a3 3 0 0 0-4.200.5zM28 32a5 5 0 0 1-8 1l-1.500 1.500-.5-5h5l-1.400 1.400a3 3 0 0 0 4.200-.5z" fill="url(#g-green)" />
        </symbol>
        <symbol id="i-binfull" viewBox="0 0 48 48">
          <path d="m13 12 4-9 8 5 7-5 4 9z" fill="url(#g-paper)" stroke="#6d87a8" /><use href="#i-bin" />
          <path d="m12 13 3-7 7 5 5-6 6 4 3 5c-7 3-17 3-24-1z" fill="#fff" stroke="#8aa0bd" />
        </symbol>

        <symbol id="i-restore" viewBox="0 0 48 48">
          <circle cx="24" cy="25" r="17" fill="url(#g-paper)" stroke="#3a5e94" strokeWidth="2.200" /><path d="M24 14v11l7 5" fill="none" stroke="#2b3e60" strokeWidth="2.600" strokeLinecap="round" /><path d="M8 25A16 16 0 0 1 31 10.500" fill="none" stroke="url(#g-green)" strokeWidth="5" /><path d="m3 22 5 9 7-7z" fill="url(#g-green)" stroke="#14591b" />
        </symbol>

        <symbol id="i-network" viewBox="0 0 48 48">
          <path d="M14 26v9h20v-9M24 35v7" fill="none" stroke="#6d7689" strokeWidth="2.600" /><circle cx="24" cy="42" r="3" fill="url(#g-green)" stroke="#14591b" />
          <rect x="3" y="7" width="21" height="17" rx="2" fill="url(#g-case)" stroke="#7d7862" /><rect x="6" y="10" width="15" height="10.500" fill="url(#g-screen)" /><rect x="24" y="10" width="21" height="17" rx="2" fill="url(#g-case)" stroke="#7d7862" /><rect x="27" y="13" width="15" height="10.500" fill="url(#g-screen)" />
        </symbol>

        <symbol id="i-help" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="url(#g-blue)" stroke="#173f94" /><path d="M7 20a18 18 0 0 1 34 0c-9-5-25-5-34 0z" fill="#fff" opacity=".35" /><path d="M17.500 18.500c0-9 13.500-8.500 13.500-.5 0 5-6 5.500-6 10.500" fill="none" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" /><circle cx="25" cy="35.500" r="2.800" fill="#fff" /></symbol>
        <symbol id="i-info" viewBox="0 0 48 48"><path d="M24 4C12 4 4 11 4 21s7 16 15 17l-2 7 11-7c9-1 16-8 16-17C44 11 36 4 24 4z" fill="url(#g-paper)" stroke="#6d87a8" /><circle cx="24.500" cy="13" r="3" fill="#2b5fd9" /><path d="M20 19.500h6V31m-6 .5h11" fill="none" stroke="#2b5fd9" strokeWidth="3.600" /></symbol>
        <symbol id="i-warning" viewBox="0 0 48 48"><path d="M21 6c1.500-3 4.500-3 6 0l17 32c1.500 3 0 5-3 5H7c-3 0-4.500-2-3-5z" fill="url(#g-yellow)" stroke="#8d5a06" /><path d="M24 16v14" stroke="#222" strokeWidth="4.500" strokeLinecap="round" /><circle cx="24" cy="36.500" r="2.700" fill="#222" /></symbol>
        <symbol id="i-error" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="url(#g-red)" stroke="#7c1409" /><path d="M7 20a18 18 0 0 1 34 0c-9-5-25-5-34 0z" fill="#fff" opacity=".35" /><path d="m16 16 16 16M32 16 16 32" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></symbol>
        <symbol id="i-power" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="8" fill="url(#g-red)" stroke="#fff" strokeWidth="2" /><path d="M16 16a12 12 0 1 0 16 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M24 10v13" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></symbol>
        <symbol id="i-logoff" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="8" fill="url(#g-yellow)" stroke="#fff" strokeWidth="2" /><circle cx="19" cy="24" r="7" fill="none" stroke="#fff" strokeWidth="4" /><path d="M26 24h13v6M33 24v5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></symbol>
        <symbol id="i-sleep" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="8" fill="url(#g-yellow)" stroke="#fff" strokeWidth="2" /><path d="M30 11a14 14 0 1 0 7 19c-10 3-16-9-7-19z" fill="#fff" /></symbol>
        <symbol id="i-restart" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="8" fill="url(#g-green)" stroke="#fff" strokeWidth="2" /><path d="M36 24a12 12 0 1 1-4-9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="m35 8 1 10-10-1z" fill="#fff" /></symbol>
        <symbol id="i-desktop" viewBox="0 0 48 48"><path d="M7 12h34v26H7z" fill="url(#g-wood)" stroke="#7a4715" /><path d="M11 16h26v18H11z" fill="#eaf4ff" stroke="#8a6a3a" /><path d="M42 6 24 27l-3 8 8-4L46 10z" fill="url(#g-blue)" stroke="#173f94" /></symbol>
        <symbol id="i-volume" viewBox="0 0 48 48"><path d="M6 18h9l12-11v34L15 30H6z" fill="url(#g-steel)" stroke="#3d465a" strokeWidth="1.500" /><path d="M33 17c4 4 4 10 0 14M38 12c7 7 7 17 0 24" fill="none" stroke="#fff" strokeWidth="3.400" strokeLinecap="round" /></symbol>
        <symbol id="i-mute" viewBox="0 0 48 48"><path d="M6 18h9l12-11v34L15 30H6z" fill="url(#g-steel)" stroke="#3d465a" strokeWidth="1.500" /><path d="m33 17 12 14M45 17 33 31" stroke="#ff6a55" strokeWidth="4" strokeLinecap="round" /></symbol>
        <symbol id="i-disk" viewBox="0 0 48 48"><path d="M8 26 14 13h20l6 13v10c0 2-1 3-3 3H11c-2 0-3-1-3-3z" fill="url(#g-steel)" stroke="#4c566b" /><path d="M8 26h32" stroke="#fff" /><rect x="12" y="30" width="16" height="4" rx="2" fill="#5d687e" /><circle cx="35" cy="32" r="2" fill="#5fff5a" stroke="#277a1c" /></symbol>
        <symbol id="i-cd" viewBox="0 0 48 48"><path d="M4 30h40v8c0 2-1 3-3 3H7c-2 0-3-1-3-3z" fill="url(#g-case)" stroke="#7d7862" /><circle cx="24" cy="20" r="15" fill="url(#g-steel)" stroke="#6d7689" /><path d="M24 5a15 15 0 0 1 13 7.500L27 18zM24 35a15 15 0 0 1-13-7.500L21 22z" fill="#c8a8ff" opacity=".7" /><circle cx="24" cy="20" r="4" fill="#fff" stroke="#6d7689" /></symbol>
        <symbol id="i-picture" viewBox="0 0 48 48"><path d="M6 8h36v32H6z" fill="#fff" stroke="#6d87a8" /><path d="M9 11h30v22H9z" fill="#8fd0ff" /><path d="M9 33v-6c8-8 14-5 18-1s8 2 12 0v7z" fill="url(#g-green)" /><circle cx="33" cy="17" r="3.500" fill="url(#g-yellow)" /></symbol>
        <symbol id="i-link" viewBox="0 0 48 48"><path d="M20 28 28 20M17 22l-5 5c-6 6 3 15 9 9l5-5M31 26l5-5c6-6-3-15-9-9l-5 5" fill="none" stroke="#2b5fd9" strokeWidth="4.500" strokeLinecap="round" /></symbol>
        <symbol id="i-flagmini" viewBox="0 0 16 16"><path d="M8 2v10" stroke="#111" strokeWidth="1.500" /><path d="M8.500 1.500v6L2.500 5z" fill="#e01010" /><path d="M3.500 14h9M5.500 12.200h5" stroke="#111" strokeWidth="1.800" /></symbol>
        <symbol id="i-minemini" viewBox="0 0 16 16"><path d="M8 1v14M1 8h14M3 3l10 10M13 3 3 13" stroke="#111" strokeWidth="1.400" /><circle cx="8" cy="8" r="4.600" fill="#111" /><circle cx="6.500" cy="6.500" r="1.300" fill="#fff" /></symbol>
        <symbol id="i-people" viewBox="0 0 16 16"><circle cx="5.500" cy="5" r="2.500" /><path d="M1 13c0-4 2-5.500 4.500-5.500S10 9 10 13z" /><circle cx="11" cy="5.500" r="2" /><path d="M11 13h4c0-3.500-1.500-5-3.800-5-.6 0-1 .1-1.400.3C10.600 9.300 11 11 11 13z" /></symbol>
      </defs>
    </svg>
  );
}

export const Sprite = memo(SpriteBase);

export function Icon({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} aria-hidden focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}
