/**
 * Junta o que duas pessoas escreveram ao mesmo tempo no mesmo texto.
 * Cada mudança é vista como um trecho trocado por outro, que é o que acontece
 * entre uma gravação e a seguinte.
 */
interface Edit {
  at: number;
  cut: number;
  add: string;
}

export function edit(before: string, after: string): Edit {
  const short = Math.min(before.length, after.length);
  let at = 0;
  while (at < short && before[at] === after[at]) at++;
  let tail = 0;
  while (tail < short - at && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  return { at, cut: before.length - at - tail, add: after.slice(at, after.length - tail) };
}

/** `base` é o último texto que os dois lados tinham em comum. */
export function merge(base: string, mine: string, theirs: string): string {
  if (mine === base || mine === theirs) return theirs;
  if (theirs === base) return mine;
  const a = edit(base, mine), b = edit(base, theirs);
  // No mesmo ponto, quem gravou antes fica na frente.
  if (b.at + b.cut <= a.at) return base.slice(0, b.at) + b.add + base.slice(b.at + b.cut, a.at) + a.add + base.slice(a.at + a.cut);
  if (a.at + a.cut <= b.at) return base.slice(0, a.at) + a.add + base.slice(a.at + a.cut, b.at) + b.add + base.slice(b.at + b.cut);
  // Mexeram no mesmo trecho: ficam as duas versões, para ninguém perder o que escreveu.
  return base.slice(0, Math.min(a.at, b.at)) + b.add + a.add + base.slice(Math.max(a.at + a.cut, b.at + b.cut));
}

/** Onde o cursor de texto fica depois que outra pessoa mexeu antes dele. */
export function moveCaret(before: string, after: string, caret: number): number {
  const e = edit(before, after);
  if (caret <= e.at) return caret;
  return caret >= e.at + e.cut ? caret + e.add.length - e.cut : Math.min(caret, e.at + e.add.length);
}
