
import {
  createBlock,
  deleteBlock,
  findBlock,
} from "../repositories/block.repository";

export async function blockUser(blockerId: number, blockedId: number) {
  if (blockerId === blockedId) {
    throw new Error("You cannot block yourself");
  }

  const existingBlock = await findBlock(blockerId, blockedId);

  if (existingBlock) {
    throw new Error("User is already blocked");
  }

  return createBlock(blockerId, blockedId);
}

export async function unblockUser(blockerId: number, blockedId: number) {
  const existingBlock = await findBlock(blockerId, blockedId);

  if (!existingBlock) {
    throw new Error("User is not blocked");
  }

  return deleteBlock(blockerId, blockedId);
}
