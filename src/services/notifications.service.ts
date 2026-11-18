import { NotificationType, Prisma } from "../generated/prisma/client";
import { NotificationsRepository } from "../repositories/notification.repository";
import { CreateNotificationInput } from "../types/notification.types";
import { AppError } from "../utils/AppError";
import { FollowManagementRepository } from "../repositories/follow-management.repository";

const VISIBLE_TYPES: NotificationType[] = [
  "LIKE",
  "COMMENT",
  "FOLLOW",
  "FOLLOW_REQUEST",
  "MENTION",
];

export class NotificationsService {
  constructor(
    private readonly notifRepo: NotificationsRepository,
    private readonly followManageRepo = new FollowManagementRepository(),
  ) {}

  async getNotifications(userId: number) {
    return this.notifRepo.findNotificationsByRecipient(userId, VISIBLE_TYPES);
  }

  async createNotification(
    input: CreateNotificationInput,
    db: Prisma.TransactionClient,
  ) {
    if (input.actorId === input.recipientId) return null;
    const isBlocked = await this.followManageRepo.isBlocked(
      input.actorId,
      input.recipientId,
      db,
    );
    if (isBlocked) return null;
    return this.notifRepo.createNotification(input, db);
  }

  async onFollowRequestAccepted(
    ownerId: number,
    followerId: number,
    db: Prisma.TransactionClient,
  ) {
    return this.notifRepo.replaceFollowRequestWithFollow(
      ownerId,
      followerId,
      db,
    );
  }

  async onFollowRequestRemoved(
    ownerId: number,
    followerId: number,
    db: Prisma.TransactionClient,
  ) {
    return this.notifRepo.deleteFollowRequestNotification(
      ownerId,
      followerId,
      db,
    );
  }

  async onUnfollow(
    followingId: number,
    followerId: number,
    db: Prisma.TransactionClient,
  ) {
    return this.notifRepo.deleteFollowNotification(followingId, followerId, db);
  }

  async onUserBlocked(
    userAId: number,
    userBId: number,
    db: Prisma.TransactionClient,
  ) {
    return this.notifRepo.deleteNotificationsBetweenUsers(
      userAId,
      userBId,
      Object.values(NotificationType),
      db,
    );
  }

  async markAllAsRead(userId: number) {
    return this.notifRepo.markAllAsRead(userId);
  }

  async markAsRead(userId: number, notificationId: number) {
    const { count } = await this.notifRepo.markAsRead(userId, notificationId);
    if (count === 0) {
      throw new AppError("Notification not found", 404);
    }
  }
}
