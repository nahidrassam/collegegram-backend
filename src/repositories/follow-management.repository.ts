import { FollowStatus } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { RelationShipUsers } from "../types/follow.types";

const userSelect = {
  id: true,
  user_name: true,
  profile: {
    select: {
      display_name: true,
      profile_pic: true,
      bio: true,
    },
  },
} as const;

export class FollowManagementRepository {
  async findUser(targetId: number) {
    return await prisma.client.findUnique({
      where: { id: targetId },
      select: {
        is_private: true,
        user_name: true,
        followers: true,
        following: true,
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

  async userRelationship(
    viewerId: number,
    targetId: number,
  ): Promise<RelationShipUsers> {
    const rows = await prisma.follow.findMany({
      where: {
        OR: [
          { followerId: viewerId, followingId: targetId },
          { followerId: targetId, followingId: viewerId },
        ],
      },
      select: {
        followerId: true,
        status: true,
      },
    });
    const mine = rows.find((r) => r.followerId === viewerId)?.status ?? null;
    const theirs = rows.find((r) => r.followerId === targetId)?.status ?? null;

    return { iFollowThem: mine, theyFollowMe: theirs };
  }
}
