import { prisma } from "../lib/prisma";

export class PrivacyRepository {
  async updatePrivacy (id: number, is_private: boolean) {
    return prisma.client.update({
      where: { id },
      data: { is_private },
      select: {
        id: true,
        is_private: true,
      },
    });
  }


}