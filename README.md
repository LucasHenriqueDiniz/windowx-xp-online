# Windows XP Online

A área de trabalho do Windows XP no navegador, dividida: o que uma pessoa arrasta, abre ou desenha, as outras veem na hora.

No ar em <https://w-xp-online.web.app/>.

## O que dá para fazer

- **Praça pública:** entra quem quiser. Setas de todo mundo, ícones, papel de parede, Calculadora e Campo Minado são de todos. Ninguém escreve texto livre: só frases prontas.
- **Minha sala:** um link para chamar amigos. Bloco de Notas, Paint, Mensageiro e a Internet de 2002 também ficam divididos.
- **Só eu:** fica no navegador e funciona sem internet.

## Rodar no computador

Precisa de Node 20.9 ou mais novo. Para as salas, também de Java 17 ou mais novo.

```bash
npm install
npm run dev            # http://localhost:4620, use "Só eu"
```

Para testar as salas sem encostar no banco de verdade, em dois terminais:

```bash
npm run emulators      # banco e login falsos, nesta máquina
npm run dev:online     # abra duas janelas do navegador
```

## Conferir

```bash
npm run lint && npm run typecheck && npm test && npm run test:rules && npm run build
npm run test:e2e       # três pessoas de mentira, num navegador de verdade
```

## Como é por dentro

| Pasta | O que tem |
| --- | --- |
| `src/sync` | A sala: janelas, pessoas, conversa, conexão. `Backend` tem duas versões, a memória deste navegador e o Firebase. |
| `src/desktop` | Regras puras das janelas e dos ícones, com testes. |
| `src/shell` | Tela: ligar, entrar, área de trabalho, barra, menu iniciar. |
| `src/programs` | Um arquivo por programa. |
| `src/art` | Ícones, retratos e papéis de parede em SVG. |
| `database.rules.json` | O que cada pessoa pode ler e gravar no banco. |

- [Criar um programa novo](docs/criar-programa.md)
- [Publicar](docs/publicar.md)
- [Plano](docs/plano.md)
- [Créditos](CREDITS.md)

Projeto de fã, sem ligação com a Microsoft.
