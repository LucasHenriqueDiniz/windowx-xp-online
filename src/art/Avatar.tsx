import { AVATARS } from "./avatars";
import { ORIGINAL, xp } from "./mode";
import { Avatar as Drawn } from "./own/Avatar";

/** Retrato do usuário: as imagens de conta do XP, ou os bichos desenhados. */
export function Avatar({ a, size = 48 }: { a: number; size?: number }) {
  if (!ORIGINAL) return <Drawn a={a} size={size} />;
  return <span className="avatar" style={{ width: size, height: size }}><img src={xp(`user/${AVATARS[a % AVATARS.length][0]}.png`)} width={size} height={size} alt="" draggable={false} /></span>;
}
