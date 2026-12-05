import { prisma } from "../lib/prisma";

export class SharePostRepository {
  async findExistingConversation(userAId: number, userBId: number) {
    if (userAId === userBId) {
      return null;
    }

    const [userLowId, userHighId] =
      userAId < userBId
        ? [userAId, userBId]
        : [userBId, userAId];

    return prisma.conversation.findUnique({
      where: {
        user_low_id_user_high_id: {
          user_low_id: userLowId,
          user_high_id: userHighId,
        },
      },
      select: {
        id: true,
      },
    });
  }

  async findPostForSharing(postId: number) {
    return prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        user_id: true,
        is_close_friends: true,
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
            is_private: true,
          },
        },
      },
    });
  }

  async isAcceptedFollower(followerId: number, followingId: number) {
    return prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
      select: {
        status: true,
      },
    });
  }

  async isBlockedEitherWay(userAId: number, userBId: number) {
    const block = await prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: userAId, blockedId: userBId },
          { blockerId: userBId, blockedId: userAId },
        ],
      },
      select: {
        blockerId: true,
      },
    });

    return block !== null;
  }

  async createPostMessage(
    conversationId: number,
    senderId: number,
    postId: number,
  ) {
    return prisma.$transaction(async (tx) => {
      await tx.conversation.update({
        where: { id: conversationId },
        data: { updated_at: new Date() },
      });
      return tx.message.create({
        data: {
          conversation_id: conversationId,
          sender_id: senderId,
          type: "POST",
          post_id: postId,
          is_sent: true,
        },
      });
    });
  }
}
