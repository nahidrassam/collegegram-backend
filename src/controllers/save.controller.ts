import type { Request, Response, NextFunction } from "express";
import {
  listSavedPostsQuerySchema,
  postSaveParamsSchema,
} from "../schemas/save.schema";
import { SaveService } from "../services/save.service";

export class SaveController {
  constructor(private readonly saveService: SaveService) {}

  async savePost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { postId } = postSaveParamsSchema.parse(req.params);
      const result = await this.saveService.savePost(req.user!.userId, postId);

      res.status(200).json({
        success: true,
        message: "Post saved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async unsavePost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { postId } = postSaveParamsSchema.parse(req.params);
      const result = await this.saveService.unsavePost(
        req.user!.userId,
        postId,
      );

      res.status(200).json({
        success: true,
        message: "Post removed from saved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSavedPosts(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { page, limit } = listSavedPostsQuerySchema.parse(req.query);
      const data = await this.saveService.getSavedPosts(
        req.user!.userId,
        page,
        limit,
      );

      res.status(200).json({
        success: true,
        message: "Saved posts retrieved successfully",
        data,
        pagination: { page, limit },
      });
    } catch (error) {
      next(error);
    }
  }
}
