# Criar um programa

1. **Registre** em `src/desktop/programs.ts`: nome, ícone e tamanho. Todo programa é de todos: quem abre, abre para o computador inteiro.
2. **Escreva** o componente em `src/programs/SeuPrograma.tsx`. Ele recebe `win` e desenha só o miolo da janela.
3. **Ligue** o componente na lista `VIEWS`, em `src/shell/Desktop.tsx`. Ele só é baixado quando alguém abre.
4. **Ponha** o ícone em `public/xp/icon` (ver [arte.md](arte.md)).

```tsx
export default function Contador({ win }: { win: Win }) {
  const [[valor = 0], mostra] = useView(win);
  return <button onClick={() => mostra(valor + 1)}>{valor}</button>;
}
```

Há dois lugares para guardar o que está dentro:

- **`useView`**: poucos números que viajam com a janela (qual pasta, qual aba, qual faixa). Já está liberado no banco.
- **`useAppValue`**: um valor próprio, para o que é maior ou muda muito, como as casas do Campo minado.

## Regras do banco

O banco recusa tudo que não está em `database.rules.json`:

- ponha o programa na lista de `win/$slot/p`;
- se usar `useAppValue`, crie o campo dentro de `app/$slot`, com tipo e tamanho máximos;
- no Windows de todos (`$room === 'praca'`) não aceite texto, endereço nem imagem: qualquer desconhecido escreve ali. Guarde o número de uma lista pronta, como `src/programs/notes.ts` e `src/desktop/errors.ts`.

Depois ponha um caso em `tests/rules.test.ts` e rode `npm run test:rules`.

O que chega da rede pode ter qualquer formato. Leia com uma função que devolve um valor seguro, como `readGame` e `decodeStroke`.
