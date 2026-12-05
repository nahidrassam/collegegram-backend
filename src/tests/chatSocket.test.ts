import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { once } from "node:events";
import jwt from "jsonwebtoken";
import { WebSocket, type WebSocketServer } from "ws";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { sendMessage } = vi.hoisted(() => ({ sendMessage: vi.fn() }));
vi.mock("../repositories/conversation.repository", () => ({ ConversationRepository: class {} }));
vi.mock("../services/conversation.service", () => ({
  ConversationService: class { sendMessage = sendMessage; },
}));

import { attachChatSocket } from "../lib/chatSocket";
import { notifyConversationUpdated } from "../lib/chatEvents";

describe("chat WebSocket", () => {
  let server: Server;
  let wss: WebSocketServer;
  let url: string;
  const clients: WebSocket[] = [];

  beforeEach(async () => {
    vi.stubEnv("JWT_SECRET", "local-chat-test-secret");
    sendMessage.mockReset();
    server = createServer();
    wss = attachChatSocket(server);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    url = `ws://127.0.0.1:${(server.address() as AddressInfo).port}/api/chat/ws`;
  });

  afterEach(async () => {
    for (const client of clients.splice(0)) client.terminate();
    for (const client of wss.clients) client.terminate();
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
    vi.unstubAllEnvs();
  });

  async function connect(userId?: number) {
    const client = new WebSocket(url);
    clients.push(client);
    await once(client, "open");
    if (userId !== undefined) {
      const ready = once(client, "message");
      client.send(JSON.stringify({ event: "authenticate", token: jwt.sign(
        { userId }, process.env.JWT_SECRET!, { expiresIn: "1h" },
      ) }));
      expect(JSON.parse(String((await ready)[0]))).toEqual({ event: "ready" });
    }
    return client;
  }

  it("rejects unauthenticated sends and invalid tokens", async () => {
    for (const data of [
      { event: "message:send", receiver_id: 2 },
      { event: "authenticate", token: "invalid" },
      { event: "authenticate", token: jwt.sign({ userId: 1 }, "wrong-secret") },
    ]) {
      const client = await connect();
      const closed = once(client, "close");
      client.send(JSON.stringify(data));
      expect((await closed)[0]).toBe(4401);
    }
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("uses the authenticated sender and acknowledges the persisted message", async () => {
    const client = await connect(1);
    const saved = { id: 10, messages: [{ id: 20, text: "hello" }] };
    sendMessage.mockResolvedValue(saved);
    const response = once(client, "message");
    client.send(JSON.stringify({ event: "message:send", requestId: "request-1",
      receiver_id: 2, sender_id: 999, message: { type: "TEXT", text: " hello ", reply_to_id: 4 } }));
    expect(JSON.parse(String((await response)[0]))).toMatchObject({
      event: "message:sent", requestId: "request-1", data: { messages: saved },
    });
    expect(sendMessage).toHaveBeenCalledWith(1, 2,
      { type: "TEXT", text: "hello", reply_to_id: 4 }, undefined);
  });

  it("rejects empty messages and socket attachment uploads", async () => {
    const client = await connect(1);
    for (const message of [{ type: "TEXT", text: " " }, { type: "IMAGE" }]) {
      const response = once(client, "message");
      client.send(JSON.stringify({ event: "message:send", requestId: "invalid",
        receiver_id: 2, message }));
      expect(JSON.parse(String((await response)[0]))).toMatchObject({ event: "error", requestId: "invalid" });
    }
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("notifies all recipient tabs without broadcasting to unrelated users", async () => {
    const first = await connect(2);
    const second = await connect(2);
    const unrelated = await connect(3);
    const received = vi.fn();
    unrelated.on("message", received);
    const responses = [once(first, "message"), once(second, "message")];
    notifyConversationUpdated(2, 1);
    for (const response of responses) {
      expect(JSON.parse(String((await response)[0]))).toEqual({ event: "conversation:updated", otherUserId: 1 });
    }
    expect(received).not.toHaveBeenCalled();
  });
});
