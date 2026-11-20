import { prisma } from "../lib/prisma";

export class PrivacyRepository {
  async updatePrivacy(id: number, is_private: boolean) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.client.update({
        where: { id },
        data: { is_private },
        select: {
          id: true,
          is_private: true,
        },
      });

      let acceptedCount = 0;
      if (!is_private) {
        const { count } = await tx.follow.updateMany({
          where: {
            followingId: id,
            status: "PENDING",
            follower: {
              blocking: { none: { blockedId: id } },
              blockedBy: { none: { blockerId: id } },
            },
          },
          data: { status: "ACCEPTED" },
        });
        acceptedCount = count;
      }

      return { ...user, acceptedCount };
    });
  }
}
