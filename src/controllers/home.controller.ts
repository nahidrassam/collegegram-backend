import type { Request, Response, NextFunction } from "express";
import { HomeService } from "../services/home.service";

export class HomefeedController {
  constructor(private readonly homeService: HomeService) {}

  async getHomeFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;

      const { limit, cursor } = res.locals.homeFeedQuery;

      const result = await this.homeService.getHomeFeed(limit, userId, cursor);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
