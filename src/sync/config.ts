/**
 * Configuração do Firebase web. Estes valores são públicos por natureza: vão
 * para o navegador de quem abre o site. Quem protege o banco são as regras em
 * `database.rules.json`, não o sigilo daqui.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyBLkoD4AiCf41YERfkQdNFiAfYYDNCu7d4",
  authDomain: "w-xp-online.firebaseapp.com",
  databaseURL: "https://w-xp-online-default-rtdb.firebaseio.com",
  projectId: "w-xp-online",
  appId: "1:623256255902:web:fc440dd8ed4798b6be6a8f",
};

/** `npm run dev:online` liga isto e nunca encosta no banco de verdade. */
export const useEmulator = process.env.NEXT_PUBLIC_EMULATOR === "1";
