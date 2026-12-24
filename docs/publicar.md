# Publicar

O site é estático (pasta `out`) e fica no Firebase Hosting do projeto `w-xp-online`. O banco é o Realtime Database do mesmo projeto.

## Testar antes, sem mexer no site do ar

**Em casa, na mesma rede:** um comando sobe o site, um banco e um login de mentira. Ele mostra o endereço para abrir no celular ou em outro computador.

```bash
npm run testar
```

**Com alguém de longe:** ponha a etiqueta `previa` no pull request. O GitHub publica uma cópia num endereço temporário do Firebase, escreve o link no pull request, e o site do ar não muda. Precisa do login anônimo e das regras do banco (abaixo).

## 1. Banco

Uma vez agora, e sempre que `database.rules.json` mudar. No [console do Firebase](https://console.firebase.google.com/project/w-xp-online):

1. **Authentication, Método de login:** ligue **Anônimo**.
2. **Realtime Database, Regras:** cole o conteúdo de `database.rules.json` e publique.

Pelo terminal, com a sua conta: `npx firebase-tools@14 deploy --only database --project w-xp-online`.

Sem isso o site abre, mas cada pessoa fica sozinha no seu computador.

## 2. Site

Aba **Actions** do GitHub, **Publish**, **Run workflow**, no ramo `main`. Leva uns 3 minutos. O campo **arte** está explicado em [arte.md](arte.md).

Mesclar na `main` não publica sozinho.

## Voltar atrás

- **Site:** console do Firebase, Hosting, histórico de versões, **Reverter**. É na hora.
- **Regras:** corrija e publique de novo.

## Se alguém abusar

O reinício limpa a bagunça, e as regras limitam o que cabe. Contra um robô feito para atrapalhar, desligue o Windows de todos: no console, em **Realtime Database, Regras**, apague o bloco `rooms` e publique. É na hora. O site continua no ar, com cada pessoa no seu próprio computador, até você colar as regras de volta.

## Dados antigos

Os ramos `desktop`, `system` e `cursors` do banco são da versão de 2025, e o site novo não usa nenhum. Podem ser apagados no console quando ela sair do ar.

## Limites do plano grátis

100 pessoas conectadas ao mesmo tempo, 1 GB guardado e 10 GB baixados por mês. Passou disso, o Firebase para de responder até o mês virar; não cobra. Quem não consegue conectar entra sozinho, com o aviso do cabo de rede.
