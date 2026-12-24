import type { Link } from "./backend";
import { LocalBackend } from "./local";
import type { Profile } from "./people";
import { Session, type RoomKind } from "./session";
import { NOW } from "./tree";

export type EnterError = "network" | "no-room";

const ROOM = /^[a-z0-9]{12}$/;
export const isRoomId = (id: string) => ROOM.test(id);

export function randomRoomId() {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => letters[n % letters.length]).join("");
}

export function enterSolo(profile: Profile): Session {
  return new Session("solo", "solo", "me", profile, new LocalBackend("xp-online:solo"), new LocalBackend("xp-online:mine-solo"));
}

/**
 * Entra na praça, na sala de um amigo (`roomId`) ou na sua própria sala, que é
 * criada na primeira vez. O Firebase só é baixado aqui.
 */
export async function enterOnline(profile: Profile, where: "plaza" | "mine" | { roomId: string }): Promise<Session> {
  const [{ signIn, drop, FirebaseBackend }, { get, ref, set, update }] = await Promise.all([import("./firebase"), import("firebase/database")]);
  const account = await signIn().catch(() => {
    throw new Error("network" satisfies EnterError);
  });
  const { db, uid } = account;
  const exists = async (id: string) => (await get(ref(db, `rooms/${id}/meta/by`))).exists();

  let roomId = "praca";
  let kind: RoomKind = "plaza";
  try {
    // Se as regras novas ainda não estão no banco, isto falha aqui, e não com a pessoa já lá dentro.
    if (where === "plaza") await get(ref(db, "rooms/praca/desk"));
    else {
      kind = "friends";
      if (where === "mine") {
        const saved = (await get(ref(db, `owners/${uid}`))).val();
        roomId = typeof saved === "string" && isRoomId(saved) ? saved : randomRoomId();
        if (roomId !== saved) await set(ref(db, `owners/${uid}`), roomId);
        if (!(await exists(roomId))) await update(ref(db, `rooms/${roomId}/meta`), { by: uid, at: NOW });
      } else {
        roomId = where.roomId;
        if (!isRoomId(roomId) || !(await exists(roomId))) throw new Error("no-room" satisfies EnterError);
      }
    }
  } catch (error) {
    drop(account);
    throw error;
  }

  // O link muda antes de a sessão existir, então o primeiro estado fica guardado.
  let session: Session | null = null;
  let pending: Link = "connecting";
  const backend = new FirebaseBackend(account, `rooms/${roomId}`, (link) => {
    pending = link;
    session?.link.set(link);
  });
  const mine = new LocalBackend(`xp-online:mine-${kind}`, () => backend.now());
  session = new Session(kind, roomId, uid, profile, backend, mine, () => backend.removeOnLeave(`people/${uid}`));
  session.link.set(pending);
  return session;
}
