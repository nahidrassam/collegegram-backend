import { FollowRepository } from "../repositories/follow.repository";
import { PrivatPublicRepository } from "../repositories/privatPublic.repository";
import { AppError } from "../utils/AppError";

export class FollowServices {
  constructor(
    private readonly followRepository: FollowRepository,
    private readonly privatPublicRepository: PrivatPublicRepository,
  ) {}
  async followersCount(targetUserId: number): Promise<number> {
    return await this.followRepository.followersCount(targetUserId);
  }

  async followingsCount(targetUserId: number): Promise<number> {
    return await this.followRepository.followingsCount(targetUserId);
  }

  async getFollowers(requesterId: number, targetUserId: number) {
    try {
      if (requesterId !== targetUserId) {
        const privacy =
          await this.privatPublicRepository.isPrivate(targetUserId);
        if (privacy?.is_private)
          if (
            await !this.followRepository.isFollowing(requesterId, targetUserId)
          )
            return "The user is privat and you do not follow it";
      }

      const followers = await this.followRepository.findFollowers(
        requesterId,
        targetUserId,
      );
      return followers;
    } catch {
      throw new AppError("Something went wronge", 500);
    }
  }
  async getFollowings(requesterId: number, targetUserId: number) {
    try {
      if (requesterId !== targetUserId) {
        const privacy =
          await this.privatPublicRepository.isPrivate(targetUserId);
        if (privacy?.is_private)
          if (
            await !this.followRepository.isFollowing(requesterId, targetUserId)
          )
            return "The user is privat and you do not follow it";
      }
      const followings = await this.followRepository.findFollowings(
        requesterId,
        targetUserId,
      );
      return followings;
    } catch {
      throw new AppError("Something went wronge", 500);
    }
  }
}
