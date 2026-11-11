import { FollowManagementRepository } from "../repositories/follow-management.repository";
import { AppError } from "../utils/AppError";
import { FollowResult, Message } from "../types/follow.types";
import { FollowStatus } from "../generated/prisma/client";

export class FollowManagementService {
  constructor(private readonly followManageRepo: FollowManagementRepository) {}

  async followUser(
    followerId: number,
    followingId: number,
  ): Promise<FollowResult | Error> {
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
    const follow = await this.followManageRepo.followUser(
      followerId,
      followingId,
      userStatus,
    );

    return {
      user_name: user.user_name,
      is_private: user.is_private,
      status: follow.status,
    };
  }

  async unfollowUser(
    currentUserId: number,
    targetId: number,
  ): Promise<Message> {
    const count = await this.followManageRepo.deleteFollow(
      currentUserId,
      targetId,
    );
    if (count === 0) throw new AppError("You are not following this user", 404);

    return { message: "User unfollowed", statusCode: 204 };
  }

  async acceptFollowReq(
    currentUserId: number,
    requesterId: number,
  ): Promise<Message> {
    const count = await this.followManageRepo.acceptFollow(
      requesterId,
      currentUserId,
    );
    if (count === 0) throw new AppError("Follow request not found", 404);

    return { message: "Follow request accepted", statusCode: 200 };
  }

  async rejectFollowReq(
    currentUserId: number,
    requesterId: number,
  ): Promise<Message> {
    const count = await this.followManageRepo.deleteFollow(
      requesterId,
      currentUserId,
      "PENDING",
    );
    if (count === 0) throw new AppError("Follow request not found", 404);

    return { message: "Follow request rejected", statusCode: 204 };
  }
}
