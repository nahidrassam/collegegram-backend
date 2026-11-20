import { Prisma } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";

export async function userExists(userId: number) {
  const user = await prisma.client.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  return user !== null;
}

export async function createBlockWithCleanup(
  blockerId: number,
  blockedId: number,
  onBlocked: (tx: Prisma.TransactionClient) => Promise<unknown>,
) {
  return prisma.$transaction(async (tx) => {
    const block = await tx.block.create({
      data: { blockerId, blockedId },
    });

    await tx.follow.deleteMany({
      where: {
        OR: [
          { followerId: blockerId, followingId: blockedId },
          { followerId: blockedId, followingId: blockerId },
        ],
      },
    });

    await onBlocked(tx);

    return block;
  });
}

export async function deleteBlock(blockerId: number, blockedId: number) {
  const { count } = await prisma.block.deleteMany({
    where: { blockerId, blockedId },
  });
  return count;
}

export async function findBlock(blockerId: number, blockedId: number) {
  return prisma.block.findUnique({
    where: {
      blockerId_blockedId: {
        blockerId,
        blockedId,
      },
    },
  });
}
