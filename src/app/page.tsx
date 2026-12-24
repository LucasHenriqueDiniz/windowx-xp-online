"use client";
import dynamic from "next/dynamic";

// O programa inteiro depende do navegador (som, tela, memória local).
const App = dynamic(() => import("@/shell/App").then((m) => m.App), {
  ssr: false,
  loading: () => <div className="screen boot"><noscript>O XP Online precisa de JavaScript para funcionar.</noscript></div>,
});

export default function Page() {
  return <App />;
}
