
import type { HomeFeedPost } from "./homefeed.types";

export type ExploreFilter = "all" | "people" | "hashtags";

export type ExploreFollowStatus = "PENDING" | "ACCEPTED" | null;

export type ExploreCursor =
  | {
      type: "posts";
      id: number;
      createdAt: Date;
    }
  | {
      type: "people";
      id: number;
    }
  | {
      type: "hashtags";
      id: number;
    };

export type ExploreRepositoryResult<T> = {
  items: T[];
  hasMore: boolean;
};

export type ExplorePerson = {
  id: number;
  user_name: string;
  followStatus: ExploreFollowStatus;
  profile: {
    profile_pic: string | null;
    display_name: string | null;
  } | null;
};

export type ExploreHashtag = {
  id: number;
  name: string;
};

export type ExplorePagination = {
  nextCursor: string | null;
  hasMore: boolean;
};

export type ExploreAllResult = {
  people: ExplorePerson[];
  posts: HomeFeedPost[];
  pagination: ExplorePagination;
};

export type ExplorePostsResult = {
  posts: HomeFeedPost[];
  pagination: ExplorePagination;
};

export type ExplorePeopleResult = {
  people: ExplorePerson[];
  pagination: ExplorePagination;
};

export type ExploreHashtagsResult = {
  hashtags: ExploreHashtag[];
  pagination: ExplorePagination;
};

export type ExploreHashtagPostsResult = {
  hashtag: ExploreHashtag;
  posts: HomeFeedPost[];
  pagination: ExplorePagination;
};

export type ExploreResult =
  | ExploreAllResult
  | ExplorePeopleResult
  | ExploreHashtagsResult;
