import { prisma } from "../lib/prisma";

type FollowListUserKey = "follower" | "following";

function addRequesterBlockState<
  T extends Record<K, { blockedBy: { blockerId: number }[] }>,
  K extends FollowListUserKey,
>(rows: T[], userKey: K) {
  return rows.map((row) => {
    const { blockedBy, ...user } = row[userKey];
    return {
      ...row,
      [userKey]: {
        ...user,
        isBlockedByRequester: blockedBy.length > 0,
      },
    };
  });
}

export class FollowRepository {
  async isFollowing(requesterId: number, targetUserId: number) {
    return prisma.follow.findFirst({
      where: {
        followerId: requesterId,
        followingId: targetUserId,
      },
    });
  }

  async followersCount(targetUserId: number): Promise<number> {
    return prisma.follow.count({
      where: {
        followingId: targetUserId,
        status: "ACCEPTED",
      },
    });
  }

  async followingsCount(targetUserId: number): Promise<number> {
    return prisma.follow.count({
      where: {
        followerId: targetUserId,
        status: "ACCEPTED",
      },
    });
  }

  async findFollowers(requesterId: number, targetUserId: number) {
    const followersWhichFollowByRequestedUser = await prisma.follow.findMany({
      where: {
        followingId: targetUserId,
        status: "ACCEPTED",
        follower: {
          followers: { some: { followerId: requesterId } },
          blocking: { none: { blockedId: requesterId } },
        },
      },
      orderBy: {
        created_at: "desc",
      },
      include: {
        follower: {
          select: {
            id: true,
            user_name: true,
            profile: {
              select: {
                display_name: true,
                profile_pic: true,
                bio: true,
              },
            },
            blockedBy: {
              where: { blockerId: requesterId },
              select: { blockerId: true },
              take: 1,
            },
          },
        },
      },
    });
    const followersWhichNotFollowByRequestedUser = await prisma.follow.findMany(
      {
        where: {
          followingId: targetUserId,
          status: "ACCEPTED",
        follower: {
          followers: { none: { followerId: requesterId } },
          blocking: { none: { blockedId: requesterId } },
        },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          follower: {
            select: {
              id: true,
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
              },
              blockedBy: {
                where: { blockerId: requesterId },
                select: { blockerId: true },
                take: 1,
              },
            },
          },
        },
      },
    );
    return {
      followersWhichFollowByRequestedUser: addRequesterBlockState(
        followersWhichFollowByRequestedUser,
        "follower",
      ),
      followersWhichNotFollowByRequestedUser: addRequesterBlockState(
        followersWhichNotFollowByRequestedUser,
        "follower",
      ),
    };
  }

  async findFollowings(requesterId: number, targetUserId: number) {
    const followingsWhichFollowByRequestedUser = await prisma.follow.findMany({
      where: {
        followerId: targetUserId,
        status: "ACCEPTED",
        following: {
          followers: { some: { followerId: requesterId } },
          blocking: { none: { blockedId: requesterId } },
        },
      },
      orderBy: {
        created_at: "desc",
      },
      include: {
        following: {
          select: {
            id: true,
            user_name: true,
            profile: {
              select: {
                display_name: true,
                profile_pic: true,
                bio: true,
              },
            },
            blockedBy: {
              where: { blockerId: requesterId },
              select: { blockerId: true },
              take: 1,
            },
          },
        },
      },
    });
    const followingsWhichNotFollowByRequestedUser =
      await prisma.follow.findMany({
        where: {
          followerId: targetUserId,
          status: "ACCEPTED",
          following: {
            followers: {
              none: { followerId: requesterId },
            },
            blocking: { none: { blockedId: requesterId } },
          },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          following: {
            select: {
              id: true,
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
              },
              blockedBy: {
                where: { blockerId: requesterId },
                select: { blockerId: true },
                take: 1,
              },
            },
          },
        },
      });

    return {
      followingsWhichFollowByRequestedUser: addRequesterBlockState(
        followingsWhichFollowByRequestedUser,
        "following",
      ),
      followingsWhichNotFollowByRequestedUser: addRequesterBlockState(
        followingsWhichNotFollowByRequestedUser,
        "following",
      ),
    };
  }
}
