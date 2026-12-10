# Red7 Online

[![CI](https://github.com/sayag11/red7/actions/workflows/ci.yml/badge.svg)](https://github.com/sayag11/red7/actions/workflows/ci.yml)

A real-time multiplayer, browser-based implementation of the card game **Red7**: create or join a
room in the lobby, and play a synchronized game with other players over WebSockets.

**Live:** https://red7.onrender.com (free-tier hosting, so the first load can take ~30 s while the
server wakes up)

> **Fan project — not affiliated.** Red7 is a card game designed by Carl Chudyk and Chris Cieslik,
> published by Asmadi Games. This is an unofficial, non-commercial fan implementation, written to
> practice real-time multiplayer web development. It is not affiliated with, endorsed by, or
> sponsored by the game's designers or publisher. The original card art is **not** included; the
> game draws plain CSS card faces instead. If you enjoy the game, please buy the real thing.

![A two-player game in progress: your palette and hand at the bottom, the opponent at the top, the deck and the rule pile in the middle](docs/screenshot.png)

## How to play

Each turn, you must end up "winning" under the current rule (the color of the top card on the
canvas pile). Either play a card to your palette, change the rule by discarding a card to the
canvas, or both. If you can't take the lead, you're out. The last player standing wins.

| Rule color | Winning condition        |
|------------|--------------------------|
| Red        | Highest card             |
| Orange     | Most of one number       |
| Yellow     | Most of one color        |
| Green      | Most even cards          |
| Blue       | Most different colors    |
| Indigo     | Most cards in a row      |
| Violet     | Most cards below 4       |

Ties are broken by the highest card, then by color rank (red > orange > … > violet).

## Tech stack

- **Client:** React 18, Vite 5, Zustand, styled-components, framer-motion, Socket.IO client
- **Server:** Node, Express, Socket.IO; the server owns rooms, turn order, and dealing
- **Rules engine:** pure TypeScript in `src/game/` (no React or DOM), unit-tested with Vitest

## Running locally

Requires Node 24 (npm 11), the version CI uses.

```bash
npm install
npm install --prefix server
npm run dev          # client on http://localhost:5175, server on :3000
```

Open the client in two browser windows (or two browsers) to play against yourself.

```bash
npm test             # Vitest: rules engine, stores, server logic
npm run lint         # ESLint, zero warnings allowed
npm run build        # production build into dist/
```

In production, the Express server serves the built `dist/` and the Socket.IO endpoint from the
same origin: `npm run build && npm start --prefix server`.

## Project layout

```
src/
  game/        Pure rules engine (TypeScript): deck, moves, canvas rules
  store/       Zustand stores and the socket event queue
  connection/  Socket.IO client and event wiring
  mainMenu/    Lobby: name, room list, create/join
  mainGame/    Game screen: hand, palette, canvas pile, deck, opponents
  shared/      Reusable UI (cards, panels, layout primitives)
server/
  server.js    Express + Socket.IO entry point
  gameLogic.js Rooms, turns, dealing, room-expiry sweeper
```

## Known limitations

- **Trusted clients.** The server is authoritative for rooms, turn order, and dealing, but move
  legality is checked on the client. Fine for friendly games, not cheat-proof.
- **No accounts.** Players identify by a name per session; rooms live in server memory.
- **Basic rules only.** The advanced "score cards" variant isn't implemented.

## License

Code: [MIT](./LICENSE). The game itself, its name, and its rules belong to their respective owners.
