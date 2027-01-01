# 💬 Chatil

A small real-time chat for your home network. One machine runs the server, and anyone on the same network can join from a browser with just a nickname: no accounts and no database.

> **Status:** experimental, in development. Chatil is meant for trusted local networks, not for the public internet. The user interface is in Brazilian Portuguese.

## ✨ Features

- Instant messaging in a single shared room
- Join with a nickname and change it at any time
- Live list of online users, with join and leave notices
- Connection status and error feedback
- Three themes (classic, midnight and forest) and a custom background image by URL

**Current limitations**

- Messages and users live only in memory; reloading the page clears the history.
- There is no authentication, and nicknames are not unique.
- After a lost connection, users must submit their nickname again.
- The notifications toggle has no effect yet, and the "is typing" hint is not connected to the server.

## 🛠️ Technologies

| Part | Stack |
| --- | --- |
| Client | React 19, TypeScript, Vite, Socket.IO Client |
| Server | Node.js, Express 5, Socket.IO |

## 📋 Requirements

- [Node.js](https://nodejs.org/) 22.18 or later in the 22.x line, or 24 or later (npm is included)
- [Git](https://git-scm.com/)

## 🚀 Getting started

Clone the repository:

```bash
git clone https://github.com/Salevieno/chatil.git
cd chatil
```

The server and the client are independent npm packages, so you need two terminals, both starting at the repository root. The commands work in PowerShell, Bash and Zsh.

**1. Start the server**

```bash
cd back-chatil/server
npm ci
npm start
```

It listens on port 3000. Open <http://localhost:3000> to check that it responds.

**2. Start the client**

```bash
cd front-chatil/client
npm ci
cp .env.example .env
npm run dev
```

Open the address printed by Vite, usually <http://localhost:5173>. Use a second tab to try a conversation.

### Chatting from other devices

1. Find the local IP address of the server machine (`ipconfig` on Windows, `ip addr` on Linux, `ifconfig` on macOS).
2. Set it in `front-chatil/client/.env`, for example:

   ```dotenv
   VITE_SOCKET_URL=http://192.168.0.10:3000
   ```

3. Start the client so that the network can reach it:

   ```bash
   npx vite --host
   ```

4. On the other devices, open the "Network" address printed by Vite. If it does not load, allow ports 3000 and 5173 through the firewall.

### Configuration

| Variable | File | Purpose |
| --- | --- | --- |
| `VITE_SOCKET_URL` | `front-chatil/client/.env` | Server URL used by the browser (required) |
| `PORT` | `back-chatil/server/.env` | Server port (optional, defaults to 3000) |

Restart the affected process after changing a value.

## 📁 Project structure

```text
back-chatil/server/        Socket.IO server
├── server.js              HTTP and Socket.IO setup
├── socketHandlers.js      Chat events and validation
├── socketEvents.js        Event names
└── userStore.js           In-memory list of online users

front-chatil/client/       React application
└── src/
    ├── chatContext.tsx    Connection and shared chat state
    ├── components/        Interface panels
    └── types/chat.ts      Shared types and event names
```

## 🤝 Contributing

1. Fork the repository and create a branch.
2. Make your change, keeping it focused.
3. In `front-chatil/client`, run `npm run lint` and `npm run build`.
4. There are no automated tests yet, so try the chat with two browser tabs.
5. Open a pull request that describes what changed and how you checked it.

Code conventions and architecture notes are in [AGENTS.md](AGENTS.md).

## 📄 License

Distributed under the [MIT License](LICENSE).
