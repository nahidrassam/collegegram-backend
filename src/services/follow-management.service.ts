import { FollowManagementRepository } from "../repositories/follow-management.repository";
import { AppError } from "../utils/AppError";
import { TargetUser, Message } from "../types/follow.types";
import { FollowStatus } from "../generated/prisma/enums";

export class FollowManagementService {
  constructor(private readonly followManageRepo: FollowManagementRepository) {}

  async followUser(
    followerId: number,
    followingId: number,
  ): Promise<TargetUser | Error> {
    //its me?
    if (followerId === followingId)
      return new AppError("You can not follow yourself!", 405);

    //ispriate?
    const user = await this.followManageRepo.findUser(followingId);
    if (!user) throw new AppError("user not found", 404);
    const userStatus = user.is_private
      ? ("PENDING" as FollowStatus)
      : ("ACCEPTED" as FollowStatus);

    //isblock?
    const isBlocked = await this.followManageRepo.isBlocked(
      followerId,
      followingId,
    );
    if (isBlocked) return new AppError("Not alloewd", 405);

    //follow
    await this.followManageRepo.followUser(followerId, followingId, userStatus);

    const valueToReturn = { ...user, status: userStatus };
    return valueToReturn;
  }

  async unfollowUser(
    followerId: number,
    followingId: number,
  ): Promise<Message> {
    const user = await this.followManageRepo.findUser(followingId);
    if (!user) throw new AppError("user not found", 404);

    await this.followManageRepo.deleteFollow(followerId, followingId);

    return { message: "User unfollowed", statusCode: 204 };
  }

  async rejectFollowReq(
    followerId: number,
    followingId: number,
  ): Promise<Message> {
    const user = await this.followManageRepo.findUser(followerId);
    if (!user) throw new AppError("user not found", 404);

    await this.followManageRepo.deleteFollow(
      followerId,
      followingId,
      "PENDING",
    );

    return { message: "Follow request rejected", statusCode: 204 };
  }
}
