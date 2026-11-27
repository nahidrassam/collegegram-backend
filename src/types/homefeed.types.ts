export type FeedCursor = {
  createdAt: Date;
  id: number;
};
export type HomeFeedRepositoryResult<T> = {
  posts: T[];
  hasMore: boolean;
};
export type FeedPagination = {
  nextCursor: string | null;
  hasMore: boolean;
};
export type HomeFeedServiceResult<T> = {
  posts: T[];
  pagination: FeedPagination;
};
export type HomeFeedPost = {
  id: number;
  caption: string;
  created_at: Date;
  likeCount: number;
  isLiked: boolean;
  isSaved: boolean;
  is_close_friends: boolean;
  user: {
    id: number;
    user_name: string;
    profile: {
      profile_pic: string | null;
      display_name: string | null;
    } | null;
  };
  media: {
    id: number;
    image_url: string;
    position: number;
  }[];
  hashtags: {
    hashtag: {
      id: number;
      name: string;
    };
  }[];
};
