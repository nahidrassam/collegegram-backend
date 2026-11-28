
import { prisma } from "../lib/prisma";
import type { ExplorePerson } from "../types/explore.types";

export class RecentProfileVisitRepository {
  async saveVisit(viewerId: number, profileId: number) {
    return prisma.recentProfileVisit.upsert({
      where: {
        viewer_id_profile_id: {
          viewer_id: viewerId,
          profile_id: profileId,
        },
      },
      create: {
        viewer_id: viewerId,
        profile_id: profileId,
      },
      update: {
        viewed_at: new Date(),
      },
    });
  }

  async getRecentUsers(viewerId: number): Promise<ExplorePerson[]> {
    const visits = await prisma.recentProfileVisit.findMany({
      where: {
        viewer_id: viewerId,
        visitedUser: {
          is: {
            blocking: {
              none: {
                blockedId: viewerId,
              },
            },
            blockedBy: {
              none: {
                blockerId: viewerId,
              },
            },
          },
        },
      },
      orderBy: {
        viewed_at: "desc",
      },
      take: 10,
      include: {
        visitedUser: {
          select: {
            id: true,
            user_name: true,
            profile: {
              select: {
                profile_pic: true,
                display_name: true,
              },
            },
            followers: {
              where: {
                followerId: viewerId,
              },
              select: {
                status: true,
              },
            },
          },
        },
      },
    });

    return visits.map(({ visitedUser }) => ({
      id: visitedUser.id,
      user_name: visitedUser.user_name,
      profile: visitedUser.profile,
      followStatus: visitedUser.followers[0]?.status ?? null,
    }));
  }

  async deleteVisit(viewerId: number, profileId: number) {
    return prisma.recentProfileVisit.deleteMany({
      where: {
        viewer_id: viewerId,
        profile_id: profileId,
      },
    });
  }

  async clearVisits(viewerId: number) {
    return prisma.recentProfileVisit.deleteMany({
      where: {
        viewer_id: viewerId,
      },
    });
  }
}
