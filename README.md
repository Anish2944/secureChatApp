# Secure Chat (Express + MongoDB backend, Expo React Native client)

## Contents
- `server/` Node/Express API + Socket.IO + MongoDB with JWT auth.
- `app/` Expo React Native client with E2EE helpers, sockets, and starter UI.

## Quick start
1) Backend
   - Copy `server/.env.example` to `server/.env` and set strong JWT secrets and your Mongo URI.
   - Install deps: `cd server && npm install`.
   - Run dev server: `npm run dev` (listens on `PORT`, default 4000).
2) Mobile app
   - Set API URL for the app (dev): `set EXPO_PUBLIC_API_URL=http://127.0.0.1:4000` (or your LAN IP).
   - Install deps: `cd app && npm install`.
   - Start Expo: `npm run start` (use Expo Go or emulator).

## Backend endpoints (all JSON)
- `POST /auth/register` `{ email, password, name }`
- `POST /auth/login` `{ email, password }`
- `POST /auth/refresh` `{ refresh }`
- `GET /auth/me` (bearer)
- `PUT /users/me` `{ name, avatarUrl? }`
- `PUT /keys/me` publish public key bundle `{ identityKeyPub, signedPreKeyPub, oneTimePreKeysPub[] }`
- `GET /keys/:userId` fetch someone’s public bundle
- `GET /conversations` list my convos
- `POST /conversations` create `{ participantIds: string[], isGroup?, title? }`
- `GET /conversations/:id/messages` fetch history
- `POST /messages` send cipher `{ conversationId, cipherText, nonce, mediaUrl? }`

## Sockets (Socket.IO)
- Auth via `auth: { token: <accessToken> }`
- `join` `[conversationIds]` join rooms
- `message:send` `{ conversationId, cipherText, nonce, mediaUrl? }` -> ack with saved message
- `message:new` broadcast to room
- `message:delivered` `messageId`
- `message:seen` `messageId`
- `message:status` broadcast `{ messageId, status }`

## E2EE model (client-driven)
- Server only stores ciphertext + nonces; never sees private keys.
- Each device should generate and store an identity keypair locally (`crypto/crypto.ts` helpers).
- Derive per-conversation shared secrets using peer public keys (for demo you can persist a shared key in `AsyncStorage` under `sharedKey:<conversationId>`).
- Messages are encrypted with libsodium `secretbox` before sending.

## Features covered in this starter
- Auth with access+refresh JWT, password hashing, rate limits, helmet, CORS.
- Conversations, messages, statuses (`sent/delivered/seen`) with Socket.IO.
- Public key bundle publishing/fetching (to support E2EE handshakes).
- React Native UI: auth screens, chat list, chat detail with optimistic sends, profile edit, logout.
- Theming: dark, modern palette; responsive layouts; safe-area friendly.

## Things to improve/finish next
- Implement real key exchange (X3DH/Double Ratchet) and rotate one-time prekeys.
- Encrypt and upload media to object storage (Supabase/S3) before sending URLs.
- Add push notifications for new messages.
- Add typing indicators + online presence.
- Strengthen validation (zod) per route and add integration tests.
- Add pagination for messages and message indexing.
- Harden security: audit logs, stronger rate limits per IP/user, CORS allowlist, input sanitization everywhere.
