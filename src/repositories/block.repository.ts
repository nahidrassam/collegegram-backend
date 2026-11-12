import { prisma } from "../lib/prisma";

export async function createBlock(
    blockerId: number,
    blockedId: number,
) {
    return prisma.block.create({
        data: {
            blockerId: blockerId,
            blockedId: blockedId,
        },
    });
}

export async function deleteBlock(
    blockerId: number,
    blockedId: number
) {
    return prisma.block.delete({
        where: {
            blockerId_blockedId: {
                blockerId,
                blockedId,
            },
        },
    });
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