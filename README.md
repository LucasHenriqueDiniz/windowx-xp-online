# Windows XP Online

<img src=".github/desktop.webp" alt="A Windows XP desktop in the browser with Paint, Minesweeper and Calculator open. One person drew a smiley, and the pointer of another, Frog 862, has just written Hi!" width="100%" />

**[Open it](https://w-xp-online.web.app/)** · One Windows XP in the browser, with everyone using it at the same time. What one person opens, drags, draws or breaks, breaks for all of them.

- You land on the same desktop as everyone else: one Paint, one Minesweeper, one Calculator, and the pointer of each person.
- You can throw icons in the Recycle Bin, delete system32 or shut the computer down for everybody.
- Every 20 minutes it gets a blue screen and comes back tidy.
- Nobody can write free text on the shared computer. For that there is **My room**, a computer only for who has the link, in Start, All Programs, Other computers. **Just me** works without internet.

It speaks English and Portuguese.

## Running it

With Node 20.9 or newer, and Java 17 or newer for the local database:

```bash
npm install
npm run emulators      # a pretend database and login, on this machine
npm run dev:online     # in another terminal: http://localhost:4620
```

Open two browser windows and you are two people. `npm run testar` does it all in one command and shows an address for other devices on the same network.

`npm run dev` also works, without Java, but it joins **the real shared computer**: what you do there shows up for whoever is online.

Before a pull request:

```bash
npm run lint && npm run typecheck && npm test && npm run test:rules && npm run build
npm run test:e2e       # three pretend people in a real browser
```

## How it was made

Next.js exported as a static site, on Firebase Hosting, with the Realtime Database carrying who did what.

| Folder | What is in it |
| --- | --- |
| `src/sync` | The shared computer: windows, people, chat, connection. `Backend` has two versions, this browser's memory and Firebase. |
| `src/desktop` | The rules of windows and icons, as pure functions with tests. |
| `src/shell` | The screen: boot, logon, desktop, taskbar, Start menu. |
| `src/programs` | One file per program. |
| `src/art` | Chooses between the original art (`public/xp`) and a redrawn one (`src/art/own`). |
| `database.rules.json` | What each person may read and write. |

The guides are in Portuguese: [making a new program](docs/criar-programa.md), [publishing](docs/publicar.md), [the art](docs/arte.md), [the plan](docs/plano.md).

## License and credits

The code is [Apache 2.0](LICENSE). The license does not cover the files in `public/xp`: Windows, and the icons, sounds and wallpapers of Windows XP, belong to Microsoft. This is a fan tribute with no connection to Microsoft, no ads and no donations. [Credits](CREDITS.md).
