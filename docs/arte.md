# Arte: original e própria

O site tem duas caras, com o mesmo código:

| | De onde vem | Onde mora |
| --- | --- | --- |
| **original** (padrão) | Ícones, sons, papéis de parede, retratos, ponteiros e letra do Windows XP, que já estavam neste repositório | `public/xp`, e só ali |
| **própria** | Desenhos e sons feitos para este projeto | `src/art/own` |

Os arquivos de `public/xp` pertencem à Microsoft. A licença deste repositório não vale para eles, e o site não tem anúncio nem doação.

## Trocar para a arte própria

Leva uns 5 minutos e não mexe em código.

1. GitHub, aba **Actions**, **Publish**, **Run workflow**.
2. No campo **arte**, escolha **propria**. O site sai sem nenhum arquivo de `public/xp`.
3. Se o pedido for também sobre o repositório: apague a pasta `public/xp`, troque `!== "propria"` por `=== "original"` em `src/art/mode.ts`, para a própria virar o padrão, e limpe o histórico do Git, porque os arquivos continuam nos commits antigos.

Para ver no computador antes: `npm run build:propria`.

## Trocar ou acrescentar uma imagem

- Ícone: `public/xp/icon/nome-16.png`, `nome-32.png` e `nome-48.png`. Use com `<Icon name="nome" />`.
- Se o nome não existir no conjunto próprio (`src/art/own/Sprite.tsx`), diga em `src/art/Icon.tsx` qual desenho entra no lugar.
- Papel de parede: `public/xp/wall/nome.webp`, uma linha em `src/art/Wallpaper.tsx` e o nome na lista de `desk/wall`, em `database.rules.json`.

## O que não havia no repositório

Isto foi refeito, e não copiado: o letreiro "Windows xp" (é texto), os desenhos das ferramentas do Paint, a explosão do Campo minado e a tremida do Messenger.
