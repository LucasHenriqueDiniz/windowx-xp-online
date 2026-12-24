import { deleteApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  inMemoryPersistence,
  initializeAuth,
  signInAnonymously,
} from "firebase/auth";
import {
  connectDatabaseEmulator,
  enableLogging,
  getDatabase,
  goOffline,
  off,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  onDisconnect,
  onValue,
  ref,
  runTransaction,
  update,
  type Database,
} from "firebase/database";
import type { Backend, ChildWatcher, Link, Patch } from "./backend";
import { firebaseConfig, useEmulator } from "./config";
import type { Json } from "./tree";

export interface Account {
  uid: string;
  db: Database;
  app: FirebaseApp;
}

const CONNECT_TIMEOUT = 9000;

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/** A última saída ainda pode estar terminando. */
let leaving: Promise<void> = Promise.resolve();

/**
 * Entra com conta anônima. Falha se a rede cair ou se o login anônimo estiver desligado no Firebase.
 *
 * `keep`: a conta fica guardada neste navegador, para a pessoa voltar à mesma sala dela. O login é
 * guardado pelo nome do app. Sem isso, cada aba é outra pessoa, e dá para testar o site em duas abas.
 */
export async function signIn(keep = false): Promise<Account> {
  await leaving;
  const saved = keep && !getApps().some((a) => a.name === "xp-minha");
  const app = initializeApp(useEmulator ? { ...firebaseConfig, projectId: "demo-xp", databaseURL: "https://demo-xp-default-rtdb.firebaseio.com" } : firebaseConfig, saved ? "xp-minha" : `xp-${Date.now()}`);
  try {
    const auth = initializeAuth(app, { persistence: saved ? [indexedDBLocalPersistence, browserLocalPersistence] : inMemoryPersistence });
    const db = getDatabase(app);
    if (useEmulator) {
      connectAuthEmulator(auth, `http://${location.hostname}:9099`, { disableWarnings: true });
      connectDatabaseEmulator(db, location.hostname, 9000);
    }
    enableLogging(false);
    await withTimeout(auth.authStateReady(), CONNECT_TIMEOUT);
    const user = auth.currentUser ?? (await withTimeout(signInAnonymously(auth), CONNECT_TIMEOUT)).user;
    return { uid: user.uid, db, app };
  } catch (error) {
    void deleteApp(app);
    throw error;
  }
}

export class FirebaseBackend implements Backend {
  private offset = 0;
  private stops: (() => void)[] = [];

  constructor(
    private account: Account,
    private root: string,
    private onLink: (link: Link) => void,
  ) {
    let wasOnline = false;
    const lost = setTimeout(() => !wasOnline && onLink("offline"), CONNECT_TIMEOUT);
    this.stops.push(
      () => clearTimeout(lost),
      onValue(ref(account.db, ".info/serverTimeOffset"), (s) => void (this.offset = Number(s.val()) || 0)),
      onValue(ref(account.db, ".info/connected"), (s) => {
        if (s.val() === true) {
          wasOnline = true;
          onLink("online");
        } else if (wasOnline) onLink("offline");
      }),
    );
  }

  private at(path: string) {
    return ref(this.account.db, `${this.root}/${path}`);
  }

  now() {
    return Date.now() + this.offset;
  }

  async patch(values: Patch) {
    try {
      await update(ref(this.account.db, this.root), values);
      return true;
    } catch {
      // As regras recusaram: o próprio SDK desfaz a mudança na tela.
      return false;
    }
  }

  async claim(path: string, value: Json) {
    try {
      const result = await runTransaction(this.at(path), (current) => (current === null ? value : undefined), { applyLocally: false });
      return result.committed;
    } catch {
      return false;
    }
  }

  async change(path: string, next: (current: Json) => Json, showNow = false) {
    try {
      return (await runTransaction(this.at(path), next, { applyLocally: showNow })).committed;
    } catch {
      return false;
    }
  }

  watch(path: string, cb: (value: Json) => void) {
    return onValue(this.at(path), (s) => cb(s.val()), () => this.onLink("denied"));
  }

  watchChildren(path: string, { set, remove }: ChildWatcher) {
    const node = this.at(path);
    const denied = () => this.onLink("denied");
    const stops = [
      onChildAdded(node, (s) => s.key && set(s.key, s.val()), denied),
      onChildChanged(node, (s) => s.key && set(s.key, s.val()), denied),
      onChildRemoved(node, (s) => s.key && remove(s.key), denied),
    ];
    return () => stops.forEach((stop) => stop());
  }

  /** O servidor apaga este ponto se a conexão cair ou a aba fechar. */
  async removeOnLeave(path: string) {
    await onDisconnect(this.at(path)).remove();
  }

  close() {
    this.stops.forEach((stop) => stop());
    const root = ref(this.account.db, this.root);
    off(root);
    // Já saí por conta própria. Sem isto, a queda desta conexão tiraria da sala quem voltou logo em seguida.
    onDisconnect(root).cancel().catch(() => {});
    // Dá tempo de a saída chegar ao servidor.
    leaving = new Promise((done) => setTimeout(() => { drop(this.account); done(); }, 400));
  }
}

export function drop({ app, db }: Account) {
  goOffline(db);
  void deleteApp(app).catch(() => {});
}
