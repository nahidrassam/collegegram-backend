import { prisma } from "../lib/prisma";
import type { CreateStoryInput } from "../types/story.types";

const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

const authorSelect = {
  id: true,
  user_name: true,
  profile: {
    select: {
      display_name: true,
      profile_pic: true,
    },
  },
} as const;

export type StoryLikeState = {
  likeCount: number;
  isLiked: boolean;
};

export class StoryRepository {
  // create a story
  async createStory(data: CreateStoryInput) {
    return prisma.story.create({
      data: {
        user_id: data.userId,
        type: data.type,
        media_url: data.mediaUrl,
        text: data.text,
        is_close_friends: data.isCloseFriends,
        expires_at: new Date(Date.now() + STORY_LIFETIME_MS),
      },
    });
  }

  // active (non-expired) stories of a single author.
  // When canSeeCloseFriends is false, close-friends stories are hidden.
  async findVisibleStories(
    authorId: number,
    canSeeCloseFriends: boolean,
    viewerId: number,
  ) {
    return prisma.story.findMany({
      where: {
        user_id: authorId,
        expires_at: { gt: new Date() },
        ...(canSeeCloseFriends ? {} : { is_close_friends: false }),
      },
      orderBy: { created_at: "desc" },
      include: {
        user: { select: authorSelect },
        views: {
          where: { user_id: viewerId },
          select: { user_id: true },
          take: 1,
        },
        likes: {
          where: { user_id: viewerId },
          select: { user_id: true },
          take: 1,
        },
        _count: { select: { views: true, likes: true } },
      },
    });
  }

  // active stories the viewer is allowed to see in their feed:
  // their own stories + stories from accepted follows (not blocked),
  // gated by close-friends membership.
  async findFeedStories(viewerId: number) {
    const stories = await prisma.story.findMany({
      where: {
        expires_at: { gt: new Date() },
        OR: [
          { user_id: viewerId },
          {
            user: {
              followers: {
                some: {
                  followerId: viewerId,
                  status: "ACCEPTED",
                },
              },
              blocking: { none: { blockedId: viewerId } },
              blockedBy: { none: { blockerId: viewerId } },
            },
          },
        ],
        AND: [
          {
            OR: [
              { is_close_friends: false },
              { user_id: viewerId },
              {
                is_close_friends: true,
                user: {
                  followers: {
                    some: {
                      followerId: viewerId,
                      status: "ACCEPTED",
                      closeFriend: { isNot: null },
                    },
                  },
                },
              },
            ],
          },
        ],
      },
      orderBy: [{ user_id: "asc" }, { created_at: "desc" }],
      include: {
        user: { select: authorSelect },
        views: {
          where: { user_id: viewerId },
          select: { user_id: true },
          take: 1,
        },
        likes: {
          where: { user_id: viewerId },
          select: { user_id: true },
          take: 1,
        },
        _count: { select: { views: true, likes: true } },
      },
    });

    return stories;
  }

  // find a story by id with its author, view count and the viewer's like state
  async findStoryById(storyId: number, viewerId?: number) {
    return prisma.story.findUnique({
      where: { id: storyId },
      include: {
        user: { select: authorSelect },
        likes: {
          where: { user_id: viewerId ?? 0 },
          select: { user_id: true },
          take: 1,
        },
        _count: { select: { views: true, likes: true } },
      },
    });
  }

  async addStoryLike(userId: number, storyId: number): Promise<StoryLikeState> {
    await prisma.storyLike.upsert({
      where: {
        user_id_story_id: {
          user_id: userId,
          story_id: storyId,
        },
      },
      create: {
        user_id: userId,
        story_id: storyId,
      },
      update: {},
    });
    return this.getStoryLikeState(userId, storyId);
  }

  async removeStoryLike(userId: number, storyId: number): Promise<StoryLikeState> {
    await prisma.storyLike.deleteMany({
      where: {
        user_id: userId,
        story_id: storyId,
      },
    });
    return this.getStoryLikeState(userId, storyId);
  }

  async getStoryLikeStatus(userId: number, storyId: number): Promise<StoryLikeState> {
    return this.getStoryLikeState(userId, storyId);
  }

  // create a STORY_REPLY message in the conversation between the replier and
  // the story owner. The conversation is created on demand, mirroring the
  // direct-messaging behaviour.
  async createStoryReply(
    senderId: number,
    ownerId: number,
    storyId: number,
    text: string,
  ) {
    const user_low_id = Math.min(senderId, ownerId);
    const user_high_id = Math.max(senderId, ownerId);

    return prisma.$transaction(async (tx) => {
      const conversation = await tx.conversation.upsert({
        where: {
          user_low_id_user_high_id: { user_low_id, user_high_id },
        },
        create: { user_low_id, user_high_id },
        update: { updated_at: new Date() },
        select: { id: true },
      });

      const message = await tx.message.create({
        data: {
          conversation_id: conversation.id,
          sender_id: senderId,
          type: "STORY_REPLY",
          text,
          story_id: storyId,
          is_sent: true,
        },
        select: {
          id: true,
          type: true,
          text: true,
          story_id: true,
          sent_at: true,
          is_sent: true,
          is_seen: true,
        },
      });

      return { conversationId: conversation.id, message };
    });
  }

  async findStoryLikers(storyId: number, skip: number, take: number) {
    const [totalCount, likers] = await Promise.all([
      prisma.storyLike.count({
        where: { story_id: storyId },
      }),
      prisma.storyLike.findMany({
        where: { story_id: storyId },
        orderBy: [{ created_at: "desc" }, { user_id: "desc" }],
        skip,
        take,
        select: {
          created_at: true,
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
      }),
    ]);

    return {
      likers: likers.map(({ created_at, user }) => ({
        userId: user.id,
        user_name: user.user_name,
        display_name: user.profile?.display_name ?? null,
        profile_pic: user.profile?.profile_pic ?? null,
        likedAt: created_at,
      })),
      totalCount,
    };
  }

  private async getStoryLikeState(userId: number, storyId: number): Promise<StoryLikeState> {
    const [likeCount, liked] = await Promise.all([
      prisma.storyLike.count({
        where: { story_id: storyId },
      }),
      prisma.storyLike.findUnique({
        where: {
          user_id_story_id: {
            user_id: userId,
            story_id: storyId,
          },
        },
        select: { user_id: true },
      }),
    ]);

    return {
      likeCount,
      isLiked: liked !== null,
    };
  }

  // whether the viewer has already seen a story
  async hasViewed(storyId: number, userId: number) {
    const view = await prisma.storyView.findUnique({
      where: {
        user_id_story_id: {
          user_id: userId,
          story_id: storyId,
        },
      },
    });
    return view !== null;
  }

  // record (or refresh) a story view
  async recordView(storyId: number, userId: number) {
    return prisma.storyView.upsert({
      where: {
        user_id_story_id: {
          user_id: userId,
          story_id: storyId,
        },
      },
      update: { viewed_at: new Date() },
      create: {
        user_id: userId,
        story_id: storyId,
      },
    });
  }

  // list users who viewed a story
  async findViewers(storyId: number) {
    return prisma.storyView.findMany({
      where: { story_id: storyId },
      orderBy: { viewed_at: "desc" },
      include: {
        user: {
          select: authorSelect,
        },
      },
    });
  }

  // delete a story owned by the user; returns number of deleted rows
  async deleteStory(storyId: number, userId: number) {
    const { count } = await prisma.story.deleteMany({
      where: { id: storyId, user_id: userId },
    });
    return count;
  }

  // basic user info for visibility checks
  async findUserBasic(userId: number) {
    return prisma.client.findUnique({
      where: { id: userId },
      select: { id: true, user_name: true, is_private: true },
    });
  }

  async findBlockRelation(blockerId: number, blockedId: number) {
    return prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId,
          blockedId,
        },
      },
    });
  }

  async findFollowRelation(viewerId: number, userId: number) {
    return prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: viewerId,
          followingId: userId,
        },
      },
      select: { status: true },
    });
  }

  async findCloseFriendRelation(viewerId: number, userId: number) {
    return prisma.closeFriend.findUnique({
      where: {
        ownerId_friendId: {
          ownerId: userId,
          friendId: viewerId,
        },
      },
    });
  }
}
