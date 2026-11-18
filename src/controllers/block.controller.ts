
import { Request, Response, NextFunction } from "express";
import {
  blockUser,
  unblockUser,
} from "../services/block.service";

export async function blockUserController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blockerId = req.user!.userId;
    const blockedId: number = res.locals.targetUserId;

    await blockUser(blockerId, blockedId);

    return res.status(201).json({
      message: "User blocked successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function unblockUserController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const blockerId = req.user!.userId;
    const blockedId: number = res.locals.targetUserId;

    await unblockUser(blockerId, blockedId);

    return res.status(200).json({
      message: "User unblocked successfully",
    });
  } catch (error) {
    next(error);
  }
}
