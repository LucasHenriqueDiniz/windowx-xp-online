import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ORIGINAL, xp } from "@/art/mode";
import "./globals.css";
import "./programs.css";

const title = "Windows XP Online: um Windows só, para todo mundo ao mesmo tempo";
const description = "Todo mundo mexe no mesmo Windows XP: um Paint, um Campo minado e uma área de trabalho só, ao vivo no navegador.";
const image = { url: ORIGINAL ? xp("og.png") : "/og-propria.png", width: 1200, height: 630, alt: "Área de trabalho do Windows XP com várias pessoas mexendo ao mesmo tempo" };

export const metadata: Metadata = {
  metadataBase: new URL("https://w-xp-online.web.app"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "pt_BR", url: "/", images: [image] },
  twitter: { card: "summary_large_image", images: [image] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#245edb", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
