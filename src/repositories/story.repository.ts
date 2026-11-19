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
        _count: { select: { views: true } },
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
        _count: { select: { views: true } },
      },
    });

    return stories;
  }

  // find a story by id with its author and view count
  async findStoryById(storyId: number) {
    return prisma.story.findUnique({
      where: { id: storyId },
      include: {
        user: { select: authorSelect },
        _count: { select: { views: true } },
      },
    });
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
