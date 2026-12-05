import type { StoryType } from "../generated/prisma/client";

export type CreateStoryInput = {
  userId: number;
  type: StoryType;
  mediaUrl?: string;
  text?: string;
  isCloseFriends: boolean;
};

export type StoryAuthor = {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
};

export type StoryViewer = {
  userId: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
  viewedAt: Date;
};

export type StoryFeedGroup = {
  author: StoryAuthor;
  isOwnStory: boolean;
  stories: StoryListItem[];
};

export type StoryLikeState = {
  likeCount: number;
  isLiked: boolean;
};

export type StoryListItem = {
  id: number;
  type: StoryType;
  mediaUrl: string | null;
  text: string | null;
  isCloseFriends: boolean;
  createdAt: Date;
  expiresAt: Date;
  viewersCount: number;
  isViewed: boolean;
  likeCount: number;
  isLiked: boolean;
};
