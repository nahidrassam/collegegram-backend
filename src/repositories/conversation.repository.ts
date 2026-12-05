import { prisma } from "../lib/prisma";
import { NewMessage } from "../schemas/message.schema";

export class ConversationRepository {
  async getAllConverstions(requesterId: number) {
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ user_low_id: requesterId }, { user_high_id: requesterId }],
      },
      orderBy: {
        updated_at: "desc",
      },
      include: {
        _count: {
          select: {
            messages: { where: { sender_id: { not: requesterId }, is_seen: false } },
          },
        },
        messages: { orderBy: { sent_at: "desc" }, take: 1 },
        user_low: {
          select: {
            id: true,
            user_name: true,
            profile: { select: { profile_pic: true, display_name: true } },
          },
        },
        user_high: {
          select: {
            id: true,
            user_name: true,
            profile: { select: { profile_pic: true, display_name: true } },
          },
        },
      },
    });
    return conversations.map(
      ({ user_low, user_high, messages, _count, ...conversation }) => ({
        ...conversation,
        otherUser:
          conversation.user_low_id === requesterId ? user_high : user_low,
        lastMessage: messages[0] ?? null,
        unreadCount: _count.messages,
      }),
    );
  }

  async markMessagesRead(requesterId: number, otherUserId: number, throughMessageId: number) {
    return prisma.message.updateMany({
      where: {
        sender_id: otherUserId,
        is_seen: false,
        id: { lte: throughMessageId },
        conversation: {
          is: {
            user_low_id: Math.min(requesterId, otherUserId),
            user_high_id: Math.max(requesterId, otherUserId),
          },
        },
      },
      data: { is_seen: true },
    });
  }

  async getAllMessages(requesterId: number, otherUserId: number) {
    const allMessages = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            user_low_id: requesterId,
            user_high_id: otherUserId,
          },
          {
            user_low_id: otherUserId,
            user_high_id: requesterId,
          },
        ],
      },
      include: {
        messages: {
          orderBy: {
            sent_at: "desc",
          },
          include: {
            post: {
              select: {
                id: true,
                caption: true,
                media: {
                  orderBy: { position: "asc" },
                  select: {
                    id: true,
                    image_url: true,
                    position: true,
                  },
                },
                user: {
                  select: {
                    id: true,
                    user_name: true,
                    profile: {
                      select: {
                        display_name: true,
                        profile_pic: true,
                      },
                    },
                  },
                },
              },
            },
            story: {
              select: {
                id: true,
                type: true,
                media_url: true,
                text: true,
                created_at: true,
                expires_at: true,
              },
            },
            reply_to: {
              select: {
                id: true,
                type: true,
                text: true,
                image_url: true,
                post_id: true,
                story_id: true,
                sender: {
                  select: {
                    id: true,
                    user_name: true,
                    profile: {
                      select: {
                        display_name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        user_low: {
          select: {
            id: true,
            user_name: true,
            profile: { select: { profile_pic: true, display_name: true } },
          },
        },
        user_high: {
          select: {
            id: true,
            user_name: true,
            profile: { select: { profile_pic: true, display_name: true } },
          },
        },
      },
    });
    if (!allMessages) {
      return null;
    }
    const { user_low, user_high, messages, ...conversation } = allMessages;
    const now = new Date();
    return {
      ...conversation,
      messages: messages.map((message) => ({
        ...message,
        story:
          message.story && message.story.expires_at > now
            ? message.story
            : null,
      })),
      otherUser:
        conversation.user_low_id === requesterId ? user_high : user_low,
    };
  }

  async sendMessage(
    requesterId: number,
    otherUserId: number,
    message: NewMessage,
    messageImagePath: string | undefined,
    repliedToId?: number,
  ) {
    const user_low_id = Math.min(requesterId, otherUserId);
    const user_high_id = Math.max(requesterId, otherUserId);
    const messageData = {
      type: message.type,

      sender: {
        connect: { id: requesterId },
      },

      ...(repliedToId != null && {
        reply_to: { connect: { id: repliedToId } },
      }),

      ...(message.type === "TEXT" && {
        text: message.text,
      }),

      ...(message.type === "IMAGE" && {
        text: message.text,
        image_url: messageImagePath,
      }),

      ...(message.type === "POST" && {
        text: message.text,
        post: {
          connect: { id: message.post_id },
        },
      }),

      ...(message.type === "STORY_REPLY" && {
        text: message.text,
        story: {
          connect: { id: message.story_id },
        },
      }),
    };
    return prisma.conversation.upsert({
      where: {
        user_low_id_user_high_id: {
          user_low_id,
          user_high_id,
        },
      },
      create: {
        user_low_id,
        user_high_id,
        messages: {
          create: messageData,
        },
      },
      update: {
        updated_at: new Date(),
        messages: {
          create: messageData,
        },
      },
      include: {
        messages: {
          orderBy: [{ sent_at: "desc" }, { id: "desc" }],
          take: 1,
          include: {
            reply_to: {
              select: {
                id: true,
                type: true,
                text: true,
                image_url: true,
                post_id: true,
                story_id: true,
                sender: {
                  select: {
                    id: true,
                    user_name: true,
                    profile: {
                      select: {
                        display_name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async validateReply(
    requesterId: number,
    otherUserId: number,
    repliedToId: number,
  ) {
    const message = await prisma.message.findFirst({
      where: {
        id: repliedToId,
        conversation: {
          is: {
            OR: [
              {
                user_low_id: requesterId,
                user_high_id: otherUserId,
              },
              {
                user_low_id: otherUserId,
                user_high_id: requesterId,
              },
            ],
          },
        },
      },
    });

    return message ? true : false;
  }
  async deleteMessage(
    requesterId: number,
    otherUserId: number,
    messageId: number,
  ) {
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        conversation: {
          is: {
            OR: [
              {
                user_low_id: requesterId,
                user_high_id: otherUserId,
              },
              {
                user_low_id: otherUserId,
                user_high_id: requesterId,
              },
            ],
          },
        },
      },
    });

    if (!message) {
      return null;
    }

    return prisma.message.delete({
      where: { id: message.id },
    });
  }
  async deleteConversation(requesterId: number, otherUserId: number) {
    const conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            user_low_id: requesterId,
            user_high_id: otherUserId,
          },
          {
            user_low_id: otherUserId,
            user_high_id: requesterId,
          },
        ],
      },
    });

    if (!conversation) {
      return null;
    }
    return prisma.conversation.delete({
      where: { id: conversation.id },
    });
  }
}
