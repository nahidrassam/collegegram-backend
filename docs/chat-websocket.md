# Local chat WebSocket

Run the backend with `npm run dev` and the frontend with `npm run dev` in their respective directories. Vite proxies `/api/chat/ws` to the local backend on port 3000. Open two browser sessions signed in as different users to exchange messages.

The WebSocket endpoint is `/api/chat/ws` on the same HTTP server as the API. The client uses `wss` automatically on HTTPS pages.

## Protocol

1. Send `{ "event": "authenticate", "token": "<JWT>" }` within five seconds. Authentication uses the existing `JWT_SECRET`. The token is sent in a frame rather than in the URL. The server replies `{ "event": "ready" }`; invalid/expired authentication closes with code `4401`.
2. Send text with `{ "event": "message:send", "requestId": "<unique ID>", "receiver_id": 2, "message": { "type": "TEXT", "text": "Hello", "reply_to_id": 123 } }`. Omit `reply_to_id` when not replying. The sender is taken exclusively from the verified token.
3. Successful persistence returns `{ "event": "message:sent", "requestId": "<same ID>", "data": <existing HTTP send response> }`. Failures return `{ "event": "error", "requestId": "<same ID>", "message": "..." }`.
4. Conversation changes send `{ "event": "conversation:updated", "otherUserId": 2 }` to each participant's connected tabs. Clients fetch the authoritative conversation and conversation list through the existing authenticated API. This also covers HTTP image uploads, post shares, story replies and conversation/message deletion.

The frontend reconnects with capped exponential backoff and reloads conversations after authentication to recover changes missed while disconnected. Sends with a missing acknowledgement are not automatically retried, avoiding accidental duplicates. Attachments continue to use the existing multipart HTTP endpoint.

Connections are tracked in memory for a single backend process. Multi-process deployments would need a shared event transport. Any reverse proxy used later must forward WebSocket upgrade requests for `/api/chat/ws`.

## Local checks

`npx vitest run src/tests/chatSocket.test.ts` runs socket integration tests on an ephemeral `127.0.0.1` port with the persistence service mocked; it does not connect to a database.
