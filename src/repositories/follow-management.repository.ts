import { client, Follow, FollowStatus } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { TargetUser } from "../types/follow.types";

export class FollowManagementRepository {
  async User(targetId: number) {
    return await prisma.client.findUnique({
      where: { id: targetId },
      select: {
        is_private: true,
        user_name: true,
        profile: {
          select: { display_name: true, profile_pic: true, bio: true },
        },
      },
    });
  }

  async followUser(
    followerId: number,
    followingId: number,
    status: FollowStatus,
  ) {
    return await prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      update: {},
      create: {
        followerId,
        followingId,
        status,
      },
    });
  }

  async isBlocked(followerId: number, targetId: number): Promise<boolean> {
    const count = await prisma.block.count({
      where: {
        OR: [
          { blockerId: followerId, blockedId: targetId },
          { blockerId: targetId, blockedId: followerId },
        ],
      },
    });
    return count > 0;
  }

  async acceptFollow(followerId: number, ownerId: number) {
    return await prisma.follow.updateMany({
      where: { followerId, followingId: ownerId, status: "PENDING" },
      data: { status: "ACCEPTED" },
    });
  }

  async deleteFollow(
    followerId: number,
    followingId: number,
    status?: FollowStatus,
  ) {
    return await prisma.follow.deleteMany({
      where: { followerId, followingId, status },
    });
  }

  async followersCount() {

  }

  async followingsCount() {

  }

  async followersList() {

  }

  async followingList() {

  }

  async situationUsers() {
    
  }
}
