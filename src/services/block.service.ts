import { Prisma } from "../generated/prisma/client";
import {
  createBlockWithCleanup,
  deleteBlock,
  findBlock,
  userExists,
} from "../repositories/block.repository";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "./notifications.service";
import { AppError } from "../utils/AppError";

const notificationsService = new NotificationsService(
  new NotificationsRepository(),
);

export async function blockUser(blockerId: number, blockedId: number) {
  if (blockerId === blockedId) {
    throw new AppError("You cannot block yourself", 400);
  }

  if (!(await userExists(blockedId))) {
    throw new AppError("User not found", 404);
  }

  if (await findBlock(blockerId, blockedId)) {
    throw new AppError("User is already blocked", 409);
  }

  try {
    return await createBlockWithCleanup(blockerId, blockedId, (tx) =>
      notificationsService.onUserBlocked(blockerId, blockedId, tx),
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError("User is already blocked", 409);
    }
    throw error;
  }
}

export async function unblockUser(blockerId: number, blockedId: number) {
  const count = await deleteBlock(blockerId, blockedId);
  if (count === 0) {
    throw new AppError("User is not blocked", 404);
  }
}
