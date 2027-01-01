# Chatil: repository instructions

Real-time chat for a trusted home network: one shared room, nickname only, state in memory. Setup, configuration and the directory overview are in [README.md](README.md).

## Architecture

Two independent npm packages, with no root `package.json` or workspace. Run npm inside the package you are changing.

- `back-chatil/server`: CommonJS JavaScript, Express 5 and Socket.IO. `server.js` only does setup; `socketHandlers.js` holds the event logic; `userStore.js` owns the `Map` of users, keyed by socket id.
- `front-chatil/client`: React 19, TypeScript and Vite, as ES modules. `ChatProvider` in `src/chatContext.tsx` owns the only socket and all shared state. Components read it through `useChat()` and never use the socket directly.

Flow: a component calls a context action, the client emits an event, the server validates it and broadcasts, and the listeners in `ChatProvider` update state. The client does not add its own messages to the list; it shows them when the server broadcasts them back.

## Commands

| Where | Command | Purpose |
| --- | --- | --- |
| `back-chatil/server` | `npm start` | Run the server (no auto-reload) |
| `front-chatil/client` | `npm run dev` | Run the client |
| `front-chatil/client` | `npm run lint` | ESLint |
| `front-chatil/client` | `npm run build` | Type check and production build |

There are no automated tests; the server's `npm test` is a placeholder that fails. Lint and build must pass, and behavior changes need a manual check with two browser tabs: join, send a message, close one tab.

## Conventions

- User-facing text, server messages and logs are in Brazilian Portuguese. Identifiers and documentation are in English.
- Two-space indentation, double quotes and semicolons in application code.
- Components are named function exports, one per file in `src/components`. Styles are plain CSS in `src/App.css`; base styles and color variables are in `src/index.css`.
- Event names follow `chat:<subject>[:<action>]` and are used through `SOCKET_EVENTS`, never as string literals.

## Adding a socket event

1. Add the name to `back-chatil/server/socketEvents.js` and to `SOCKET_EVENTS` in `front-chatil/client/src/types/chat.ts`. Nothing checks that the two lists match.
2. Add its payload to `SocketEventMap` in `chat.ts`.
3. Handle it in `socketHandlers.js`, validating the input and reporting failures with `emitError`.
4. In `ChatProvider`, register the listener and its `client.off` cleanup, or add an action to the context value.

## Watch out for

- The server is the authority on validation. It limits nicknames to 20 characters (the client does too) and messages to 300.
- The server listens on all interfaces and accepts any origin, so that LAN devices can connect. This is intentional, and only suitable for trusted networks.
- `VITE_SOCKET_URL` is read when Vite starts or builds. Without it, the client tries to connect to its own address and fails.
- `typingUsers`, `setTypingUsers` and `notificationsEnabled` are groundwork for planned features, not dead code. They have no server side yet.
- Never commit `.env` files. Update the matching `.env.example` when a variable changes.
