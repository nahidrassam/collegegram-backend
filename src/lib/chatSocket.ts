import type { Server } from "node:http";
import jwt from "jsonwebtoken";
import { WebSocket, WebSocketServer } from "ws";
import { z } from "zod";
import { chatEvents } from "./chatEvents";
import { ConversationRepository } from "../repositories/conversation.repository";
import { ConversationService } from "../services/conversation.service";
import { sendMessageSchema } from "../schemas/message.schema";
import { AppError } from "../utils/AppError";

const sendSchema = z.object({
  event: z.literal("message:send"),
  requestId: z.string().min(1).max(100),
  receiver_id: z.number().int().positive().safe(),
  message: sendMessageSchema,
});

export function attachChatSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: "/api/chat/ws", maxPayload: 32 * 1024 });
  const service = new ConversationService(new ConversationRepository());
  const users = new Map<number, Set<WebSocket>>();
  const alive = new Set<WebSocket>();

  function notify(userId: number, otherUserId: number) {
    for (const socket of users.get(userId) ?? []) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ event: "conversation:updated", otherUserId }));
      }
    }
  }
  chatEvents.on("conversation:updated", notify);

  wss.on("connection", (socket) => {
    let userId: number | undefined;
    let expiresAt = 0;
    let sending = false;
    const checkExpiration = setInterval(() => {
      if (userId !== undefined && Date.now() >= expiresAt) socket.close(4401, "Token expired");
    }, 30000);
    checkExpiration.unref();
    const authTimeout = setTimeout(() => socket.close(4401, "Authentication required"), 5000);
    alive.add(socket);
    socket.on("pong", () => alive.add(socket));
    socket.on("error", () => socket.terminate());
    socket.on("close", () => {
      clearTimeout(authTimeout);
      clearInterval(checkExpiration);
      alive.delete(socket);
      if (userId !== undefined) {
        const sockets = users.get(userId);
        sockets?.delete(socket);
        if (!sockets?.size) users.delete(userId);
      }
    });

    socket.on("message", async (raw, isBinary) => {
      let requestId: string | undefined;
      try {
        if (isBinary) throw new AppError("Only JSON messages are supported", 400);
        const data = JSON.parse(raw.toString());
        if (userId === undefined) {
          const auth = z.object({ event: z.literal("authenticate"), token: z.string().min(1) }).parse(data);
          const secret = process.env.JWT_SECRET;
          if (!secret) throw new Error("JWT_SECRET is not defined");
          const payload = jwt.verify(auth.token, secret);
          if (typeof payload === "string" || !Number.isSafeInteger(payload.userId) || payload.userId < 1) {
            throw new Error("Invalid token");
          }
          userId = payload.userId as number;
          expiresAt = payload.exp ? payload.exp * 1000 : Infinity;
          const sockets = users.get(userId) ?? new Set<WebSocket>();
          sockets.add(socket);
          users.set(userId, sockets);
          clearTimeout(authTimeout);
          socket.send(JSON.stringify({ event: "ready" }));
          return;
        }
        if (Date.now() >= expiresAt) {
          socket.close(4401, "Token expired");
          return;
        }
        if (typeof data?.requestId === "string") requestId = data.requestId.slice(0, 100);
        const input = sendSchema.parse(data);
        if (input.message.type !== "TEXT") throw new AppError("Use HTTP for attachments", 400);
        if (sending) throw new AppError("A message is already being sent", 429);
        sending = true;
        try {
          const messages = await service.sendMessage(userId, input.receiver_id, input.message, undefined);
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ event: "message:sent", requestId: input.requestId,
              data: { success: true, message: "Message sent", messages } }));
          }
        } finally {
          sending = false;
        }
      } catch (error) {
        if (userId === undefined) {
          socket.close(4401, "Invalid authentication");
          return;
        }
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ event: "error", requestId,
            message: error instanceof AppError ? error.message : "ارسال پیام ناموفق بود" }));
        }
      }
    });
  });

  const heartbeat = setInterval(() => {
    for (const socket of wss.clients) {
      if (!alive.delete(socket)) socket.terminate();
      else socket.ping();
    }
  }, 30000);
  heartbeat.unref();
  wss.on("close", () => {
    clearInterval(heartbeat);
    chatEvents.off("conversation:updated", notify);
  });
  return wss;
}
