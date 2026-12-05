import path from "node:path";
import { removeFile } from "../utils/removeFile";
import { StoryRepository } from "../repositories/story.repository";
import { AppError } from "../utils/AppError";
import { prisma } from "../lib/prisma";
import { NotificationsService } from "./notifications.service";
import type { StoryType } from "../generated/prisma/client";
import type {
  CreateStoryInput,
  StoryAuthor,
  StoryFeedGroup,
  StoryListItem,
} from "../types/story.types";

type StoryAuthorRow = {
  id: number;
  user_name: string;
  profile: {
    display_name: string | null;
    profile_pic: string | null;
  } | null;
};

type StoryRow = {
  id: number;
  type: StoryType;
  media_url: string | null;
  text: string | null;
  is_close_friends: boolean;
  created_at: Date;
  expires_at: Date;
  user?: StoryAuthorRow;
  views: { user_id: number }[];
  likes: { user_id: number }[];
  _count: { views: number; likes: number };
};

function toAuthor(user: StoryAuthorRow): StoryAuthor {
  return {
    id: user.id,
    user_name: user.user_name,
    display_name: user.profile?.display_name ?? null,
    profile_pic: user.profile?.profile_pic ?? null,
  };
}

function toListItem(story: StoryRow): StoryListItem {
  return {
    id: story.id,
    type: story.type,
    mediaUrl: story.media_url,
    text: story.text,
    isCloseFriends: story.is_close_friends,
    createdAt: story.created_at,
    expiresAt: story.expires_at,
    viewersCount: story._count.views,
    isViewed: story.views.length > 0,
    likeCount: story._count.likes,
    isLiked: story.likes.length > 0,
  };
}

export class StoryService {
  constructor(
    private readonly storyRepo: StoryRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createStory(input: CreateStoryInput, uploadedFilePath?: string) {
    try {
      if (input.type === "TEXT") {
        if (!input.text || input.text.trim().length === 0) {
          throw new AppError("Text is required for TEXT stories", 400);
        }
        input.mediaUrl = undefined;
      } else if (!input.mediaUrl) {
        throw new AppError("Media is required for IMAGE/VIDEO stories", 400);
      }

      const story = await this.storyRepo.createStory(input);

      return {
        id: story.id,
        type: story.type,
        mediaUrl: story.media_url,
        text: story.text,
        isCloseFriends: story.is_close_friends,
        createdAt: story.created_at,
        expiresAt: story.expires_at,
        viewersCount: 0,
        isViewed: false,
        likeCount: 0,
        isLiked: false,
      };
    } catch (error) {
      if (uploadedFilePath) {
        await removeFile(uploadedFilePath);
      }
      throw error;
    }
  }

  async getMyStories(userId: number): Promise<StoryListItem[]> {
    const stories = await this.storyRepo.findVisibleStories(userId, true, userId);
    return stories.map(toListItem);
  }

  async getUserStories(authorId: number, viewerId: number): Promise<StoryListItem[]> {
    const author = await this.storyRepo.findUserBasic(authorId);
    if (!author) {
      throw new AppError("User not found", 404);
    }

    if (authorId === viewerId) {
      const stories = await this.storyRepo.findVisibleStories(authorId, true, viewerId);
      return stories.map(toListItem);
    }

    const blockedViewer = await this.storyRepo.findBlockRelation(authorId, viewerId);
    if (blockedViewer) {
      throw new AppError("User not found", 404);
    }

    const blockedUser = await this.storyRepo.findBlockRelation(viewerId, authorId);
    const follow = await this.storyRepo.findFollowRelation(viewerId, authorId);
    const canSee = !blockedUser && (!author.is_private || follow?.status === "ACCEPTED");

    if (!canSee) {
      return [];
    }

    const closeFriend = await this.storyRepo.findCloseFriendRelation(viewerId, authorId);
    const canSeeCloseFriends = !!closeFriend;

    const stories = await this.storyRepo.findVisibleStories(authorId, canSeeCloseFriends, viewerId);
    return stories.map(toListItem);
  }

  async getFeed(viewerId: number): Promise<StoryFeedGroup[]> {
    const stories = await this.storyRepo.findFeedStories(viewerId);

    const groups = new Map<number, StoryFeedGroup>();

    for (const story of stories) {
      const authorId = story.user.id;

      let group = groups.get(authorId);
      if (!group) {
        group = {
          author: toAuthor(story.user),
          isOwnStory: authorId === viewerId,
          stories: [],
        };
        groups.set(authorId, group);
      }

      group.stories.push(toListItem(story));
    }

    return [...groups.values()];
  }

  async getStory(storyId: number, viewerId: number) {
    const story = await this.storyRepo.findStoryById(storyId, viewerId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    await this.assertViewable(story, viewerId);

    const shouldRecordView = story.user_id !== viewerId;
    if (shouldRecordView) {
      await this.storyRepo.recordView(storyId, viewerId);
    }

    const isViewed = shouldRecordView
      ? await this.storyRepo.hasViewed(storyId, viewerId)
      : false;

    return {
      id: story.id,
      type: story.type,
      mediaUrl: story.media_url,
      text: story.text,
      isCloseFriends: story.is_close_friends,
      createdAt: story.created_at,
      expiresAt: story.expires_at,
      viewersCount: story._count.views,
      isViewed,
      likeCount: story._count.likes,
      isLiked: story.likes.length > 0,
      author: toAuthor(story.user),
    };
  }

  async replyToStory(storyId: number, userId: number, text: string) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    if (story.user_id === userId) {
      throw new AppError("You cannot reply to your own story", 400);
    }

    await this.assertViewable(story, userId);

    const { conversationId, message } = await this.storyRepo.createStoryReply(
      userId,
      story.user_id,
      storyId,
      text,
    );

    return {
      conversationId,
      message: {
        id: message.id,
        type: message.type,
        text: message.text,
        storyId: message.story_id,
        sentAt: message.sent_at,
        isSent: message.is_sent,
        isSeen: message.is_seen,
      },
      story: {
        id: story.id,
        type: story.type,
        mediaUrl: story.media_url,
        text: story.text,
        createdAt: story.created_at,
        expiresAt: story.expires_at,
        author: toAuthor(story.user),
      },
    };
  }

  async likeStory(storyId: number, userId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    await this.assertViewable(story, userId);

    await prisma.$transaction(async (tx) => {
      const created = await this.storyRepo.addStoryLike(
        userId,
        storyId,
        tx,
      );

      if (created) {
        await this.notificationsService.createNotification(
          {
            recipientId: story.user_id,
            actorId: userId,
            type: "LIKE",
            storyId,
          },
          tx,
        );
      }
    });

    return this.storyRepo.getStoryLikeStatus(userId, storyId);
  }

  async unlikeStory(storyId: number, userId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    await this.assertViewable(story, userId);
    return this.storyRepo.removeStoryLike(userId, storyId);
  }

  async getStoryLikeStatus(storyId: number, viewerId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    await this.assertViewable(story, viewerId);
    return this.storyRepo.getStoryLikeStatus(viewerId, storyId);
  }

  async getStoryLikers(storyId: number, ownerId: number, page: number, limit: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story) {
      throw new AppError("Story not found", 404);
    }
    if (story.user_id !== ownerId) {
      throw new AppError("You are not the owner of this story", 403);
    }

    const result = await this.storyRepo.findStoryLikers(
      storyId,
      (page - 1) * limit,
      limit,
    );
    return { ...result, page, limit };
  }

  async recordView(storyId: number, viewerId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story || story.expires_at <= new Date()) {
      throw new AppError("Story not found", 404);
    }

    if (story.user_id === viewerId) {
      throw new AppError("You cannot view your own story", 400);
    }

    await this.assertViewable(story, viewerId);
    await this.storyRepo.recordView(storyId, viewerId);
  }

  async getViewers(storyId: number, viewerId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story) {
      throw new AppError("Story not found", 404);
    }

    if (story.user_id !== viewerId) {
      throw new AppError("You are not the owner of this story", 403);
    }

    const viewers = await this.storyRepo.findViewers(storyId);

    return viewers.map((view) => ({
      userId: view.user_id,
      user_name: view.user.user_name,
      display_name: view.user.profile?.display_name ?? null,
      profile_pic: view.user.profile?.profile_pic ?? null,
      viewedAt: view.viewed_at,
    }));
  }

  async deleteStory(storyId: number, viewerId: number) {
    const story = await this.storyRepo.findStoryById(storyId);
    if (!story) {
      throw new AppError("Story not found", 404);
    }

    if (story.user_id !== viewerId) {
      throw new AppError("You are not the owner of this story", 403);
    }

    const count = await this.storyRepo.deleteStory(storyId, viewerId);
    if (count === 0) {
      throw new AppError("Story not found", 404);
    }

    if (story.media_url) {
      const filePath = path.join(
        process.cwd(),
        "uploads",
        "stories",
        path.basename(story.media_url),
      );
      await removeFile(filePath);
    }
  }

  private async assertViewable(
    story: { user_id: number; is_close_friends: boolean },
    viewerId: number,
  ) {
    if (story.user_id === viewerId) return;

    const blockedViewer = await this.storyRepo.findBlockRelation(story.user_id, viewerId);
    if (blockedViewer) throw new AppError("Story not found", 404);

    const blockedUser = await this.storyRepo.findBlockRelation(viewerId, story.user_id);
    if (blockedUser) throw new AppError("Story not found", 404);

    const author = await this.storyRepo.findUserBasic(story.user_id);
    const follow = await this.storyRepo.findFollowRelation(viewerId, story.user_id);
    const canSee = !!author && (!author.is_private || follow?.status === "ACCEPTED");
    if (!canSee) throw new AppError("Story not found", 404);

    if (story.is_close_friends) {
      const closeFriend = await this.storyRepo.findCloseFriendRelation(viewerId, story.user_id);
      if (!closeFriend) throw new AppError("Story not found", 404);
    }
  }
}
