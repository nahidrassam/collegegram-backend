import { NextFunction, Request, Response } from "express";
import { FollowManagementService } from "../services/follow-management.service";

export class FollowManagementController {
  constructor(private readonly followManageService: FollowManagementService) {}

  //follow
  followUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.followManageService.followUser(
        req.user!.userId,
        res.locals.targetUserId,
      );
      const message =
        result.status === "PENDING" ? "Follow request sent" : "User followed";

      return res.status(200).json({ success: true, message, result });
    } catch (error) {
      next(error);
    }
  };

  //unfollow
  unfollowUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { message } = await this.followManageService.unfollowUser(
        req.user!.userId,
        res.locals.targetUserId,
      );
      return res.status(200).json({ success: true, message });
    } catch (error) {
      next(error);
    }
  };

  //accept follow req
  acceptFollowReq = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { message } = await this.followManageService.acceptFollowReq(
        req.user!.userId,
        res.locals.targetUserId,
      );
      return res.status(200).json({ success: true, message });
    } catch (error) {
      next(error);
    }
  };

  //reject follow
  rejectFollowReq = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { message } = await this.followManageService.rejectFollowReq(
        req.user!.userId,
        res.locals.targetUserId,
      );
      return res.status(200).json({ success: true, message });
    } catch (error) {
      next(error);
    }
  };
}
