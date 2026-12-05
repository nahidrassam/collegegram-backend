export type CreatePostInput = {
  userId: number;
  caption: string;
  imageUrls: string[];
  link?: string | null;
  hashtags?: string[];
  isCloseFriends?: boolean;
  commentsDisabled?: boolean;
};
export type UpdatePostInput = {
  caption: string;
  imageUrls?: string[];
  // `undefined` means "keep the current link", `null` means "remove the link".
  link?: string | null;
  hashtags: string[];
  isCloseFriends: boolean;
  commentsDisabled: boolean;
};
