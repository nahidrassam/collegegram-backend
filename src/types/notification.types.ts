import { NotificationType } from "../generated/prisma/client";

export type CreateNotificationInput = {
  recipientId: number;
  actorId: number;
  type: NotificationType;
  postId?: number;
  commentId?: number;
  storyId?: number;
};
