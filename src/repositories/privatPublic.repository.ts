import { prisma } from "../lib/prisma";

export class PrivatPublicRepository {
  async isPrivate(targetUserId: number) {
    return await prisma.client.findFirst({
      where: { id: targetUserId },
      select: { is_private: true },
    });
  }
}
