"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { Win } from "@/desktop/windows";
import { Icon } from "@/art/Sprite";
import { tr } from "@/lib/i18n";
import { play } from "@/lib/sounds";
import { useAppData, useAppValue, useShell } from "@/shell/context";
import { MenuBar } from "@/shell/Menu";
import type { Patch } from "@/sync/backend";
import { NOW } from "@/sync/tree";
import { chord, LEVELS, readGame, solve } from "./mines";

const CELL = 18;
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
export const sizeFor = (lvl: 0 | 1 | 2) => ({ w: LEVELS[lvl].cols * CELL + 36, h: LEVELS[lvl].rows * CELL + 124 });

const Digits = ({ n }: { n: number }) => <span className="digits">{n < 0 ? `-${String(Math.min(99, -n)).padStart(2, "0")}` : String(Math.min(999, n)).padStart(3, "0")}</span>;

const Cell = memo(function Cell({ i, look, n, label }: { i: number; look: string; n: number; label: string }) {
  return <button type="button" data-i={i} tabIndex={-1} aria-label={label} className={`c ${look}${look === "open" && n ? ` n${n}` : ""}`}>{look === "open" && n ? n : null}{look === "flag" || look === "wrong" ? <Icon name="flagmini" size={14} /> : null}{look === "mine" || look === "boom" || look === "wrong" ? <Icon name="minemini" size={15} /> : null}</button>;
});

export default function Minesweeper({ win }: { win: Win }) {
  const { session, phone } = useShell();
  const { backend, base } = useAppData(win);
  const [raw] = useAppValue(win, "mines");
  const game = useMemo(() => readGame(raw), [raw]);
  const board = useMemo(() => (game ? solve(game) : null), [game]);
  const [flagging, setFlagging] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [clock, setClock] = useState(0);
  const path = `${base}/mines`;
  const send = (patch: Patch) => { session.touch(win.id); void backend.patch(patch); };

  const start = (lvl: 0 | 1 | 2) => {
    send({ [path]: { seed: newSeed(), lvl } });
    session.edit(win.id, sizeFor(lvl));
  };

  // Janela recém-aberta: quem abriu sorteia o tabuleiro.
  const made = useRef(false);
  useEffect(() => {
    if (raw || made.current || win.by !== session.uid) return;
    const timer = setTimeout(() => {
      made.current = true;
      void backend.claim(path, { seed: newSeed(), lvl: 0 });
    }, 250);
    return () => clearTimeout(timer);
  }, [raw, backend, path, win.by, session.uid]);

  const over = !!board && (board.won || board.boom !== null);
  const t0 = game?.t0 ?? null;
  const t1 = game?.t1 ?? null;

  useEffect(() => {
    if (t0 === null || t1 !== null) return;
    const timer = setInterval(() => setClock(backend.now()), 250);
    return () => clearInterval(timer);
  }, [t0, t1, backend]);
  const time = t0 === null ? 0 : Math.max(0, Math.floor(((t1 ?? clock) - t0) / 1000));

  // Fim de jogo: som para todos, e o relógio para uma vez só.
  const ended = useRef<string | null>(null);
  useEffect(() => {
    if (!board || !game) return;
    const key = over ? `${game.seed}` : null;
    if (key && ended.current === null && t1 === null) play(board.won ? "win" : "boom");
    ended.current = key;
    if (over && t1 === null) void backend.claim(`${path}/t1`, NOW);
  }, [over, board, game, t1, backend, path]);

  if (!game || !board) return <div className="loading"><span /></div>;
  const { cols, rows, mines } = LEVELS[game.lvl];

  function open(i: number) {
    if (!game || !board || over || game.flags.has(i)) return;
    if (game.first === null) return send({ [`${path}/first`]: i, [`${path}/t0`]: NOW, [`${path}/o/${i}`]: 1 });
    const cells = board.open.has(i) ? chord(game, board, i) : [i];
    if (!cells.length) return;
    play("click");
    send(Object.fromEntries(cells.map((c) => [`${path}/o/${c}`, 1])));
  }
  function flag(i: number) {
    if (!game || !board || over || board.open.has(i)) return;
    play("click");
    send({ [`${path}/f/${i}`]: game.flags.has(i) ? null : 1 });
  }
  const at = (e: React.SyntheticEvent) => {
    const i = (e.target as Element).closest<HTMLElement>("[data-i]")?.dataset.i;
    return i === undefined ? null : Number(i);
  };
  const face = board.won ? "😎" : board.boom !== null ? "😵" : pressing ? "😮" : "🙂";

  return (
    <div className="mines">
      <MenuBar menus={[[tr("Jogo", "Game"), [
        { label: tr("Novo", "New"), hint: "F2", onPick: () => start(game.lvl) }, "-",
        { label: tr("Iniciante", "Beginner"), mark: game.lvl === 0, onPick: () => start(0) },
        { label: tr("Intermediário", "Intermediate"), mark: game.lvl === 1, onPick: () => start(1) },
        { label: tr("Especialista", "Expert"), mark: game.lvl === 2, onPick: () => start(2) }, "-",
        { label: tr("Sair", "Exit"), onPick: () => session.close(win.id) },
      ]]]}>
        {phone && <button type="button" className={flagging ? "on" : ""} aria-pressed={flagging} onClick={() => setFlagging(!flagging)}>🚩 {flagging ? tr("Marcando", "Flagging") : tr("Marcar", "Flag")}</button>}
      </MenuBar>
      <div className="board">
        <div className="panel">
          <Digits n={mines - game.flags.size} />
          <button type="button" className="face" aria-label={tr("Novo jogo", "New game")} onClick={() => start(game.lvl)}>{face}</button>
          <Digits n={time} />
        </div>
        <div className="scroll">
          <div
            className="cells"
            tabIndex={0}
            style={{ gridTemplateColumns: `repeat(${cols}, var(--cell))` }}
            onKeyDown={(e) => { if (e.key === "F2") { e.preventDefault(); start(game.lvl); } }}
            onPointerDown={(e) => e.button === 0 && setPressing(true)}
            onPointerUp={() => setPressing(false)}
            onPointerLeave={() => setPressing(false)}
            onClick={(e) => { const i = at(e); if (i !== null) (flagging ? flag : open)(i); }}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); const i = at(e); if (i !== null) flag(i); }}
          >
            {Array.from({ length: cols * rows }, (_, i) => {
              const flagged = game.flags.has(i);
              const isMine = board.mines.has(i);
              const look = board.open.has(i) ? "open" : i === board.boom ? "boom" : board.boom !== null && isMine && !flagged ? "mine" : board.boom !== null && flagged && !isMine ? "wrong" : flagged || (board.won && isMine) ? "flag" : "shut";
              return <Cell key={i} i={i} look={look} n={board.numbers[i]} label={`${tr("Casa", "Cell")} ${Math.floor(i / cols) + 1}, ${(i % cols) + 1}`} />;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
