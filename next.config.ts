import type { NextConfig } from "next";

// O site é só arquivo estático: o Firebase Hosting serve a pasta `out`.
const config: NextConfig = {
  output: "export",
  // Para servir a prévia dentro de uma pasta: `BASE_PATH=/previa npm run build`.
  basePath: process.env.BASE_PATH || undefined,
  trailingSlash: true,
  reactStrictMode: true,
  agentRules: false,
  images: { unoptimized: true },
  // Deixa abrir o `npm run dev` pelo celular, na rede de casa.
  allowedDevOrigins: ["192.168.*.*"],
};

export default config;
