import { EventEmitter } from "node:events";

export const chatEvents = new EventEmitter();

export function notifyConversationUpdated(userId: number, otherUserId: number) {
  chatEvents.emit("conversation:updated", userId, otherUserId);
}
