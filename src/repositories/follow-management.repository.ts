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
  ) {
    try {
      return await prisma.follow.upsert({
        where: { followerId_followingId: { followerId, followingId } },
        update: {},
        create: { followerId, followingId, status },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return await prisma.follow.findUniqueOrThrow({
          where: { followerId_followingId: { followerId, followingId } },
        });
      }
      throw error;
    }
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

  async acceptFollow(followerId: number, ownerId: number): Promise<number> {
    const { count } = await prisma.follow.updateMany({
      where: { followerId, followingId: ownerId, status: "PENDING" },
      data: { status: "ACCEPTED" },
    });
    return count;
  }

  async deleteFollow(
    followerId: number,
    followingId: number,
    status?: FollowStatus,
  ): Promise<number> {
    const { count } = await prisma.follow.deleteMany({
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
