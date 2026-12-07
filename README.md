# SPChat Client

React + TypeScript + Vite frontend for the SPChat API contract.

## Development
```bash
npm install
cp .env.example .env
npm run dev
```
Vite serves on port 3001 and proxies `/api` and `/ws` to `http://localhost:8000`. Set `VITE_API_TARGET` to your backend origin when needed. For a deployed same-origin reverse proxy, leave `VITE_API_BASE` empty.

## Implemented
- Register/login, in-memory access token, HttpOnly refresh-cookie restoration and single-flight refresh (Web Locks where available)
- REST client for auth, profile, contacts, direct messages, and groups
- WebSocket token handshake, ping heartbeat, refresh-token update, exponential reconnect
- Direct and group message views, group creation, profile editing

## API notes
The client follows the supplied target contract. User/chat/group endpoints and WebSocket require the backend v1-to-v2 migration to be deployed. The frontend does not persist access tokens. Message history is fetched from REST; live delivery uses WebSocket.
