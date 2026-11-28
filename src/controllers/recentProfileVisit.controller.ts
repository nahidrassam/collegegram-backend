
import { Request, Response, NextFunction } from "express";
import { RecentProfileVisitRepository } from "../repositories/RecentProfileVisitRepository";
import { RecentProfileVisitService } from "../services/RecentProfileVisitService";

const recentProfileVisitService = new RecentProfileVisitService(
  new RecentProfileVisitRepository(),
);

export class RecentProfileVisitController {
  async saveVisit(req: Request, res: Response, next: NextFunction) {
    try {
      const viewerId = req.user!.userId;
      const profileId = Number(req.params.userId);

      await recentProfileVisitService.saveVisit(viewerId, profileId);

      res.status(200).json({
        success: true,
        message: "Profile visit saved successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async getRecentUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const viewerId = req.user!.userId;
      const users = await recentProfileVisitService.getRecentUsers(viewerId);

      res.status(200).json({ users });
    } catch (error) {
      next(error);
    }
  }
}

export const recentProfileVisitController =
  new RecentProfileVisitController();
