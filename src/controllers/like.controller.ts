import type { Request, Response, NextFunction } from "express";
import { postLikeParamsSchema } from "../schemas/like.schema";
import { LikeService } from "../services/like.service";

export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  async likePost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { postId } = postLikeParamsSchema.parse(req.params);
      const result = await this.likeService.likePost(req.user!.userId, postId);

      res.status(200).json({
        success: true,
        message: "Post liked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async unlikePost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { postId } = postLikeParamsSchema.parse(req.params);
      const result = await this.likeService.unlikePost(
        req.user!.userId,
        postId,
      );

      res.status(200).json({
        success: true,
        message: "Post unliked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
