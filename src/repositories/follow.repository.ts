
import { prisma } from "../lib/prisma";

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
    const followersWhichFollowByRequestedUser =
      await prisma.follow.findMany({
        where: {
          followingId: targetUserId,
          status: "ACCEPTED",
          follower: {
            followers: {
              some: { followerId: requesterId },
            },
          },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          follower: {
            select: {
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
              },
            },
          },
        },
      });

    const followersWhichNotFollowByRequestedUser =
      await prisma.follow.findMany({
        where: {
          followingId: targetUserId,
          status: "ACCEPTED",
          follower: {
            followers: {
              none: { followerId: requesterId },
            },
          },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          follower: {
            select: {
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
              },
            },
          },
        },
      });

    return {
      followersWhichFollowByRequestedUser,
      followersWhichNotFollowByRequestedUser,
    };
  }

  async findFollowings(requesterId: number, targetUserId: number) {
    const followingsWhichFollowByRequestedUser =
      await prisma.follow.findMany({
        where: {
          followerId: targetUserId,
          status: "ACCEPTED",
          following: {
            followers: {
              some: { followerId: requesterId },
            },
          },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          following: {
            select: {
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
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
          },
        },
        orderBy: {
          created_at: "desc",
        },
        include: {
          following: {
            select: {
              user_name: true,
              profile: {
                select: {
                  display_name: true,
                  profile_pic: true,
                  bio: true,
                },
              },
            },
          },
        },
      });

    return {
      followingsWhichFollowByRequestedUser,
      followingsWhichNotFollowByRequestedUser,
    };
  }
}
