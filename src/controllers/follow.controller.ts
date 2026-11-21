import { NextFunction, Request, Response } from "express";
import { FollowServices } from "../services/follow.service";

export class FollowController {
  constructor(private readonly followServices: FollowServices) {}

  followersCount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const followersCount = await this.followServices.followersCount(
        Number(req.params.userId),
      );
      return res
        .status(200)
        .json({ success: true, message: "follower count", followersCount });
    } catch (error) {
      next(error);
    }
  };

  followingsCount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const followingsCount = await this.followServices.followingsCount(
        Number(req.params.userId),
      );
      return res
        .status(200)
        .json({ success: true, message: "follower count", followingsCount });
    } catch (error) {
      next(error);
    }
  };

  getFollowers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const otherId = req.params.userId
        ? Number(req.params.userId)
        : req.user!.userId;
      const followers = await this.followServices.getFollowers(
        req.user!.userId,
        otherId,
      );
      return res
        .status(200)
        .json({ success: true, message: "user and folowers found", followers });
    } catch (error) {
      next(error);
    }
  };

  getFollowings = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const otherId = req.params.userId
        ? Number(req.params.userId)
        : req.user!.userId;
      const followings = await this.followServices.getFollowings(
        req.user!.userId,
        otherId,
      );
      return res.status(200).json({
        success: true,
        message: "user and folowings found",
        followings,
      });
    } catch (error) {
      next(error);
    }
  };
}
