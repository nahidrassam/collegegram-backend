import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { findMany, updateMany } = vi.hoisted(() => ({
  findMany: vi.fn(), updateMany: vi.fn(),
}));
vi.mock("../lib/prisma", () => ({ prisma: {
  conversation: { findMany }, message: { updateMany },
} }));

import { ConversationRepository } from "../repositories/conversation.repository";
import { ConversationService } from "../services/conversation.service";
import { chatEvents } from "../lib/chatEvents";

describe("conversation unread messages", () => {
  const repository = new ConversationRepository();
  const service = new ConversationService(repository);

  beforeEach(() => vi.resetAllMocks());
  afterEach(() => chatEvents.removeAllListeners("conversation:updated"));

  it("returns the incoming unread count without including sent messages", async () => {
    findMany.mockResolvedValue([{
      id: 10, user_low_id: 1, user_high_id: 2,
      user_low: { id: 1 }, user_high: { id: 2 },
      messages: [{ id: 30 }], _count: { messages: 3 },
    }]);
    const result = await repository.getAllConverstions(1);
    expect(result[0]).toMatchObject({ unreadCount: 3, otherUser: { id: 2 } });
    expect(result[0]).not.toHaveProperty("_count");
    expect(findMany.mock.calls[0]![0].include._count.select.messages.where)
      .toEqual({ sender_id: { not: 1 }, is_seen: false });
  });

  it("only marks incoming messages in the authenticated user's conversation up to the displayed message", async () => {
    updateMany.mockResolvedValue({ count: 2 });
    await repository.markMessagesRead(8, 2, 100);
    expect(updateMany).toHaveBeenCalledWith({
      where: {
        sender_id: 2, is_seen: false, id: { lte: 100 },
        conversation: { is: { user_low_id: 2, user_high_id: 8 } },
      },
      data: { is_seen: true },
    });
  });

  it("syncs both participants after reading, without generating a repeated sync loop", async () => {
    const listener = vi.fn();
    chatEvents.on("conversation:updated", listener);
    updateMany.mockResolvedValueOnce({ count: 2 }).mockResolvedValueOnce({ count: 0 });
    await service.markMessagesRead(1, 2, 100);
    expect(listener.mock.calls).toEqual([[1, 2], [2, 1]]);
    await service.markMessagesRead(1, 2, 100);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
