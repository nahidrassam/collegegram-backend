
import type { Request, Response, NextFunction } from "express";
import { ExploreService } from "../services/explore.service";

export class ExploreController {
  constructor(private readonly exploreService: ExploreService) {}

  async getExplorePosts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;

      const { limit, cursor, search, filter } = res.locals.exploreQuery;

      const result = await this.exploreService.getExplore(
        limit,
        userId,
        cursor,
        search,
        filter,
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getHashtagPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { hashtagId, limit, cursor } = res.locals.hashtagQuery;

      const result = await this.exploreService.getHashtagPosts(
        limit,
        userId,
        hashtagId,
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
