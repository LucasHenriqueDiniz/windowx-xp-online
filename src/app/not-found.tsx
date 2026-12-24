import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página não encontrada · Windows XP Online", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="screen lost">
      <h1>404</h1>
      <p>Esta página não existe. <span lang="en">This page does not exist.</span></p>
      <Link href="/">Voltar para a área de trabalho</Link>
    </main>
  );
}
