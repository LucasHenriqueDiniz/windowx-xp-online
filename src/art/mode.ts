/**
 * Interruptor da arte. "original" usa a pasta public/xp, com os arquivos do Windows XP
 * que já estavam neste repositório. "propria" usa os desenhos e sons de src/art/own.
 *
 * Para trocar: ação Publish, campo "arte". Passo a passo em docs/arte.md.
 */
export const ORIGINAL = process.env.NEXT_PUBLIC_ART !== "propria";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Endereço de um arquivo da arte original. */
export const xp = (file: string) => `${BASE}/xp/${file}`;
