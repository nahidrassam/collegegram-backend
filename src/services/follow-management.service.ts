import { FollowManagementRepository } from "../repositories/follow-management.repository";
import { AppError } from "../utils/AppError";
import { FollowResult, Message } from "../types/follow.types";
import { FollowStatus } from "../generated/prisma/client";
import { NotificationsService } from "./notifications.service";
import { prisma } from "../lib/prisma";

export class FollowManagementService {
  constructor(
    private readonly followManageRepo: FollowManagementRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async followUser(
    followerId: number,
    followingId: number,
  ): Promise<FollowResult> {
    //its me?
    if (followerId === followingId)
      throw new AppError("You can not follow yourself!", 400);

    //ispriate?
    const user = await this.followManageRepo.findUserBasic(followingId);
    if (!user) throw new AppError("user not found", 404);

    //isblock?
    const isBlocked = await this.followManageRepo.isBlocked(
      followerId,
      followingId,
    );
    if (isBlocked) throw new AppError("Not allowed", 405);
    const userStatus: FollowStatus = user.is_private ? "PENDING" : "ACCEPTED";

    //follow
    return prisma.$transaction(async (tx) => {
      const { follow, created } = await this.followManageRepo.followUser(
        followerId,
        followingId,
        userStatus,
        tx,
      );

      if (created) {
        await this.notificationsService.createNotification(
          {
            recipientId: followingId,
            actorId: followerId,
            type: follow.status === "PENDING" ? "FOLLOW_REQUEST" : "FOLLOW",
          },
          tx,
        );
      }

      return {
        user_name: user.user_name,
        is_private: user.is_private,
        status: follow.status,
      };
    });
  }

  async unfollowUser(
    currentUserId: number,
    targetId: number,
  ): Promise<Message> {
    return prisma.$transaction(async (tx) => {
      const count = await this.followManageRepo.deleteFollow(
        currentUserId,
        targetId,
        tx,
      );
      if (count === 0) throw new AppError("You are not following this user", 404);

      await this.notificationsService.onUnfollow(targetId, currentUserId, tx);
      // This endpoint can also cancel a pending follow request.
      await this.notificationsService.onFollowRequestRemoved(
        targetId,
        currentUserId,
        tx,
      );

      return { message: "User unfollowed", statusCode: 204 };
    });
  }

  async acceptFollowReq(
    currentUserId: number,
    requesterId: number,
  ): Promise<Message> {
    return prisma.$transaction(async (tx) => {
      const count = await this.followManageRepo.acceptFollow(
        requesterId,
        currentUserId,
        tx,
      );
      if (count === 0) throw new AppError("Follow request not found", 404);

      await this.notificationsService.onFollowRequestAccepted(
        currentUserId,
        requesterId,
        tx,
      );

      return { message: "Follow request accepted", statusCode: 200 };
    });
  }

  async rejectFollowReq(
    currentUserId: number,
    requesterId: number,
  ): Promise<Message> {
    return prisma.$transaction(async (tx) => {
      const count = await this.followManageRepo.deleteFollow(
        requesterId,
        currentUserId,
        tx,
        "PENDING",
      );
      if (count === 0) throw new AppError("Follow request not found", 404);

      await this.notificationsService.onFollowRequestRemoved(
        currentUserId,
        requesterId,
        tx,
      );

      return { message: "Follow request rejected", statusCode: 204 };
    });
  }
}
