import { NotificationType, Prisma } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { CreateNotificationInput } from "../types/notification.types";
import { FollowManagementRepository } from "./follow-management.repository";

const actorSelect = {
  id: true,
  user_name: true,
  profile: { select: { profile_pic: true, display_name: true } },
} as const;

export class NotificationsRepository {
  constructor(
    private readonly followManageRepo = new FollowManagementRepository(),
  ) {}

  async findNotificationsByRecipient(
    recipientId: number,
    types: NotificationType[],
  ) {
    const notifications = await prisma.notification.findMany({
      where: {
        recipient_id: recipientId,
        type: { in: types },
        actor_id: { not: null },
        actor: {
          is: {
            blocking: { none: { blockedId: recipientId } },
            blockedBy: { none: { blockerId: recipientId } },
          },
        },
      },
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        type: true,
        is_read: true,
        created_at: true,
        actor: {
          select: {
            ...actorSelect,
            followers: {
              where: { followerId: recipientId },
              select: { status: true },
            },
          },
        },
        post: {
          select: {
            id: true,
            user: { select: { user_name: true } },
            media: {
              orderBy: { position: "asc" },
              take: 1,
              select: { image_url: true },
            },
          },
        },
        comment: {
          select: { id: true, content: true },
        },
        story: {
          select: {
            id: true,
            type: true,
            media_url: true,
            text: true,
          },
        },
      },
    });

    return notifications.map((notification) => {
      if (!notification.actor) return notification;

      const { followers, ...actor } = notification.actor;
      return {
        ...notification,
        actor: {
          ...actor,
          follow_status: followers[0]?.status ?? null,
        },
      };
    });
  }

  async createNotification(
    input: CreateNotificationInput,
    db: Prisma.TransactionClient,
  ) {
    return db.notification.create({
      data: {
        recipient_id: input.recipientId,
        actor_id: input.actorId,
        type: input.type,
        post_id: input.postId,
        comment_id: input.commentId,
        story_id: input.storyId,
      },
    });
  }

  async deleteFollowRequestNotification(
    recipientId: number,
    actorId: number,
    db: Prisma.TransactionClient,
  ) {
    return db.notification.deleteMany({
      where: {
        recipient_id: recipientId,
        actor_id: actorId,
        type: "FOLLOW_REQUEST",
      },
    });
  }

  async deleteFollowNotification(
    recipientId: number,
    actorId: number,
    db: Prisma.TransactionClient,
  ) {
    return db.notification.deleteMany({
      where: {
        recipient_id: recipientId,
        actor_id: actorId,
        type: "FOLLOW",
      },
    });
  }

  async replaceFollowRequestWithFollow(
    recipientId: number,
    actorId: number,
    db: Prisma.TransactionClient,
  ) {
    const isBlocked = await this.followManageRepo.isBlocked(
      actorId,
      recipientId,
      db,
    );
    if (isBlocked) return null;

    await db.notification.deleteMany({
      where: {
        recipient_id: recipientId,
        actor_id: actorId,
        type: "FOLLOW_REQUEST",
      },
    });
    return db.notification.create({
      data: {
        recipient_id: recipientId,
        actor_id: actorId,
        type: "FOLLOW",
      },
    });
  }

  async deleteNotificationsBetweenUsers(
    userAId: number,
    userBId: number,
    types: NotificationType[],
    db: Prisma.TransactionClient,
  ) {
    return db.notification.deleteMany({
      where: {
        type: { in: types },
        OR: [
          { recipient_id: userAId, actor_id: userBId },
          { recipient_id: userBId, actor_id: userAId },
        ],
      },
    });
  }

  async markAllAsRead(recipientId: number) {
    return prisma.notification.updateMany({
      where: { recipient_id: recipientId, is_read: false },
      data: { is_read: true },
    });
  }

  async markAsRead(recipientId: number, notificationId: number) {
    return prisma.notification.updateMany({
      where: { id: notificationId, recipient_id: recipientId },
      data: { is_read: true },
    });
  }
}
