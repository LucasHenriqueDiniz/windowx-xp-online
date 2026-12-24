import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./programs.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://w-xp-online.web.app"),
  title: "Windows XP Online: a área de trabalho dividida com os amigos",
  description: "Uma recriação do Windows XP no navegador em que todo mundo mexe na mesma área de trabalho: janelas, Paint, Campo Minado e mensageiro, ao vivo.",
  alternates: { canonical: "/" },
  openGraph: { title: "Windows XP Online", description: "Todo mundo na mesma área de trabalho, ao vivo.", type: "website", locale: "pt_BR", url: "/" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#245edb", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
