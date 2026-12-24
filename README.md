# Windows XP Online

Um Windows XP só, no navegador, com todo mundo mexendo nele ao mesmo tempo. O que uma pessoa abre, arrasta, desenha ou estraga, estraga para todas.

No ar em <https://w-xp-online.web.app/>.

## O que dá para fazer

- Abrir o site é cair direto na mesma área de trabalho que os outros: um Paint, um Campo minado, uma Calculadora, e a seta de cada um.
- Jogar ícones na lixeira, apagar o system32, desligar o computador de todo mundo.
- A cada 20 minutos, tela azul para todos, e ele volta arrumado.
- Ninguém escreve texto livre no Windows de todos. Para isso há **Minha sala**, um computador só de quem tem o link, em Iniciar, Todos os programas, Outros computadores. **Só eu** funciona sem internet.

## Rodar no computador

Precisa de Node 20.9 ou mais novo. Para mexer com mais gente, também de Java 17 ou mais novo.

```bash
npm install
npm run dev            # http://localhost:4620, você sozinho
```

Para testar as salas sem encostar no banco de verdade, em dois terminais:

```bash
npm run emulators      # banco e login falsos, nesta máquina
npm run dev:online     # abra duas janelas do navegador
```

Ou `npm run testar`, que sobe tudo de uma vez e mostra o endereço para abrir em outro aparelho da mesma rede.

## Conferir

```bash
npm run lint && npm run typecheck && npm test && npm run test:rules && npm run build
npm run test:e2e       # três pessoas de mentira, num navegador de verdade
```

## Como é por dentro

| Pasta | O que tem |
| --- | --- |
| `src/sync` | O computador dividido: janelas, pessoas, conversa, conexão. `Backend` tem duas versões, a memória deste navegador e o Firebase. |
| `src/desktop` | Regras puras das janelas e dos ícones, com testes. |
| `src/shell` | Tela: ligar, entrar, área de trabalho, barra, menu iniciar. |
| `src/programs` | Um arquivo por programa. |
| `src/art` | Escolhe entre a arte original (`public/xp`) e a própria (`src/art/own`). |
| `database.rules.json` | O que cada pessoa pode ler e gravar no banco. |

- [Criar um programa novo](docs/criar-programa.md)
- [Publicar](docs/publicar.md)
- [Arte original e própria](docs/arte.md)
- [Plano](docs/plano.md)
- [Créditos](CREDITS.md)

Homenagem de fã, sem ligação com a Microsoft, sem anúncio e sem doação. A licença deste repositório não vale para os arquivos de `public/xp`.
