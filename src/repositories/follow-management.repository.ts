import { FollowStatus, Prisma } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import {
  RelationshipUsers,
  UserBasic,
  UserPublicProfile,
} from "../types/follow.types";

const profileSelect = {
  display_name: true,
  profile_pic: true,
  bio: true,
} as const;

export class FollowManagementRepository {
  async findUserBasic(userId: number): Promise<UserBasic | null> {
    return prisma.client.findUnique({
      where: { id: userId },
      select: { id: true, user_name: true, is_private: true },
    });
  }

  async findUserProfile(userId: number): Promise<UserPublicProfile | null> {
    const user = await prisma.client.findUnique({
      where: { id: userId },
      select: {
        id: true,
        user_name: true,
        is_private: true,
        profile: { select: profileSelect },
        _count: {
          select: {
            followers: { where: { status: "ACCEPTED" } },
            following: { where: { status: "ACCEPTED" } },
          },
        },
      },
    });
    if (!user) return null;

    const { _count, ...rest } = user;
    return {
      ...rest,
      followersCount: _count.followers,
      followingCount: _count.following,
    };
  }

  async followUser(
    followerId: number,
    followingId: number,
    status: FollowStatus,
    db: Prisma.TransactionClient,
  ) {
    const { count } = await db.follow.createMany({
      data: [{ followerId, followingId, status }],
      skipDuplicates: true,
    });
    const follow = await db.follow.findUniqueOrThrow({
      where: { followerId_followingId: { followerId, followingId } },
    });
    return { follow, created: count > 0 };
  }

  async isBlocked(
    followerId: number,
    targetId: number,
    db: Prisma.TransactionClient = prisma,
  ): Promise<boolean> {
    const count = await db.block.count({
      where: {
        OR: [
          { blockerId: followerId, blockedId: targetId },
          { blockerId: targetId, blockedId: followerId },
        ],
      },
    });
    return count > 0;
  }

  async acceptFollow(
    followerId: number,
    ownerId: number,
    db: Prisma.TransactionClient,
  ): Promise<number> {
    const { count } = await db.follow.updateMany({
      where: { followerId, followingId: ownerId, status: "PENDING" },
      data: { status: "ACCEPTED" },
    });
    return count;
  }

  async deleteFollow(
    followerId: number,
    followingId: number,
    db: Prisma.TransactionClient,
    status?: FollowStatus,
  ): Promise<number> {
    const { count } = await db.follow.deleteMany({
      where: { followerId, followingId, status },
    });
    return count;
  }

  async userRelationship(
    viewerId: number,
    targetId: number,
  ): Promise<RelationshipUsers> {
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
