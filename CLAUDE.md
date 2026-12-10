# CLAUDE.md — red7/ (online card game)

Guidance for an AI coding agent working in **this** repository. The workspace-level `../CLAUDE.md`
covers the sibling projects; this file is the detailed reference for `red7/`.

## What this app is

A real-time multiplayer implementation of the Red7 card game: a React + Vite client and a Socket.IO
+ Express server. Players create/join rooms and play synchronized games over WebSockets.

## Commands

```bash
cd red7
npm run dev          # Client + server concurrently (client :5175, server :3000)
npm run dev:client   # Vite client only (port pinned to 5175)
npm run dev:server   # Express/Socket.IO server only (port 3000)
npm run build        # vite build
npm run lint         # ESLint (max-warnings 0)
npm test             # vitest run

# Server has its own package (red7/server)
cd red7/server && npm start   # node server.js
```

### Freeing disk space

Dependencies and build output can be regenerated (about 230 MB):

```bash
cd red7
rm -rf node_modules server/node_modules dist   # clean

npm ci && npm ci --prefix server               # restore
npm run build                                  # dist/, only needed for a production build
```

Don't use `git clean -X`: it also deletes the git-ignored `.cert/` and the card art in
`src/assets/cards/*.png`, which exists only locally (not in git; see the `red7-archive` repo or
`../red7-full-history-backup.bundle` to restore it).

## Architecture

- **`src/game/`** — Pure TypeScript rules engine (deck, moves, canvas rules, types). No React/DOM;
  unit-tested in `src/game/__tests__/`.
- **`src/store/`** — Zustand stores (`gameStore`, `onlineStore`) and `eventQueue` for socket events.
- **`src/mainGame/`** — Game screen: `App.js`, `components/` (GameScreen, Opponents, Pile,
  PlayerSection), `hooks/` (deck/hand/pile/panel/player-status actions), `constants/`.
- **`src/mainMenu/`** — Lobby UI: `MainMenuScreen`, `UserSection`, `ActiveRoomSection`, `Rooms/`.
- **`src/connection/`** — `socket.js` (Socket.IO client; dev URL **hardcoded** to
  `http://127.0.0.1:3000`, same-origin in production) and `socketEvents.js`.
- **`src/shared/components/Card/`** — Cards. Card art PNGs in `src/assets/cards/` are
  **git-ignored** (kept out of the public repo); when absent, `CardFace.js` draws the card in CSS.
  Never commit those images.
- **`server/`** — Express + Socket.IO backend: `server.js`, `socketEvents.js`, `gameLogic.js`,
  `onlineUtils.js`, `constants.js`, `utils/`. Tests run from the root `npm test`.
- **Stack**: React 18, Vite 5, Zustand, Socket.IO, styled-components, framer-motion, lodash.
  No auth: players identify by name/room. Deployed to Render (`red7.onrender.com`).
- **Public repo**: this repo is public. Don't commit secrets, certs (`.cert/` is ignored), `.env`,
  card art, or employer-related details.
