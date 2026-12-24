# Publicar

O site é estático (pasta `out`) e fica no Firebase Hosting do projeto `w-xp-online`. O banco é o Realtime Database do mesmo projeto.

São **duas publicações separadas**, nesta ordem na primeira vez.

## 1. Regras do banco

Uma vez agora, e sempre que `database.rules.json` mudar.

No [console do Firebase](https://console.firebase.google.com/project/w-xp-online), em Realtime Database, aba **Regras**, cole o conteúdo de `database.rules.json` e publique. Pelo terminal, com a sua conta:

```bash
npx firebase-tools@14 deploy --only database --project w-xp-online
```

Antes, em Authentication, aba **Método de login**, confira se **Anônimo** está ligado. Sem isso as salas não abrem, e só "Só eu" funciona.

O site novo e as regras novas andam juntos: publique um logo depois do outro.

## 2. Site

Aba **Actions** do GitHub, **Publish**, **Run workflow**, no ramo `main`. Leva uns 3 minutos.

Mesclar na `main` não publica sozinho.

## Voltar atrás

- **Site:** console do Firebase, Hosting, histórico de versões, **Reverter**. É na hora.
- **Regras:** se algo der errado com elas, corrija e publique de novo. "Só eu" funciona mesmo com o banco desligado, então não há pressa.

## Dados antigos

Os ramos `desktop`, `system` e `cursors` do banco são da versão de 2025, e o site novo não usa nenhum. Podem ser apagados no console quando você quiser.

## Limites do plano grátis

100 pessoas conectadas ao mesmo tempo, 1 GB guardado e 10 GB baixados por mês. Passou disso, o Firebase para de responder até o mês virar; não cobra.
