export type CreatePostInput = {
  userId: number;
  caption: string;
  imageUrls: string[];
  hashtags?: string[];
  isCloseFriends?: boolean;
  commentsDisabled?: boolean;
};
export type UpdatePostInput = {
  caption?: string;
  imageUrls?: string[];
  hashtags?: string[];
  isCloseFriends?: boolean;
  commentsDisabled?: boolean;
};
