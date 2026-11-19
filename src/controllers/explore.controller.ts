
import type { Request, Response, NextFunction } from "express";
import { ExploreService } from "../services/explore.service";

export class ExploreController {
  constructor(private readonly exploreService: ExploreService) {}

  async getExplorePosts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;

      const { limit, cursor } = res.locals.exploreQuery;

      const result = await this.exploreService.getExplorePosts(
        limit,
        userId,
        cursor,
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

