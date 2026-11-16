
import { Request, Response, NextFunction } from "express";
import {
  addCloseFriend,
  removeCloseFriend,
} from "../services/closeFriend.service";

export async function addCloseFriendController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const ownerId = req.user!.userId;
    const friendId = Number(req.params.userId);

    await addCloseFriend(ownerId, friendId);

    return res.status(201).json({
      message: "User added to close friends successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function removeCloseFriendController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const ownerId = req.user!.userId;
    const friendId = Number(req.params.userId);

    await removeCloseFriend(ownerId, friendId);

    return res.status(200).json({
      message: "User removed from close friends successfully",
    });
  } catch (error) {
    next(error);
  }
}
