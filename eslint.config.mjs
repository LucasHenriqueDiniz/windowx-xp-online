import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

// A arte é de pontos contados: o componente de imagem do Next a borraria.
const art = { rules: { "@next/next/no-img-element": "off" } };

const config = [...next, ...ts, art, { ignores: ["out/**", ".next/**", "next-env.d.ts", "test-results/**"] }];
export default config;
