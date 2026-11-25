import type { Request, Response, NextFunction } from "express";
import { SharePostService } from "../services/share-post.service";
import { sharePostSchema } from "../schemas/share-post.schema";

export class SharePostController {
  constructor(private readonly sharePostService: SharePostService) {}

  async sharePost(req: Request, res: Response, next: NextFunction) {
    try {
      const input = sharePostSchema.parse(req.body);
      const senderId = req.user!.userId;

      const result = await this.sharePostService.sharePost(senderId, input);

      return res.status(200).json({
        success: true,
        message: "Post sharing processed",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
