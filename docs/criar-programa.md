# Criar um programa

1. **Registre** em `src/desktop/programs.ts`: nome, ícone, tamanho e quem divide a janela (`sharing`).
2. **Escreva** o componente em `src/programs/SeuPrograma.tsx`. Ele recebe `win` e desenha só o miolo da janela.
3. **Ligue** o componente na lista `VIEWS`, em `src/shell/Desktop.tsx`. Ele só é baixado quando alguém abre.
4. **Desenhe** o ícone como `<symbol id="i-nome">` em `src/art/Sprite.tsx`, em 48 x 48.

```tsx
export default function Contador({ win }: { win: Win }) {
  const [valor, setValor] = useAppValue(win, "contador");
  return <button onClick={() => setValor(Number(valor ?? 0) + 1)}>{Number(valor ?? 0)}</button>;
}
```

`useAppValue` guarda o valor na sala, se a janela é dividida, ou só no navegador, se é da pessoa. O componente não precisa saber qual dos dois.

## Se a janela é dividida

O banco recusa tudo que não está nas regras. Em `database.rules.json`:

- ponha o programa na lista de `win/$slot/p`;
- crie o campo dentro de `app/$slot`, com tipo e tamanho máximos;
- na praça (`$room === 'praca'`) não aceite texto, endereço nem desenho livre: qualquer desconhecido escreve ali.

Depois ponha um caso em `tests/rules.test.ts` e rode `npm run test:rules`.

O que chega da rede pode ter qualquer formato. Leia com uma função que devolve um valor seguro, como `readGame` e `decodeStroke`.
