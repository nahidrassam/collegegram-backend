import type { NextFunction, Request, Response } from "express";
import {
  commentIdParamsSchema,
  commentPostParamsSchema,
  createCommentBodySchema,
  listCommentsQuerySchema,
} from "../schemas/comment.schema";
import { CommentService } from "../services/comment.service";

export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  async listComments(req: Request, res: Response, next: NextFunction) {
    try {
      const { postId } = commentPostParamsSchema.parse(req.params);
      const { page, limit } = listCommentsQuerySchema.parse(req.query);
      const data = await this.commentService.listComments(postId, req.user!.userId, page, limit);
      return res.status(200).json({ success: true, message: "Comments retrieved successfully", data: { ...data, page, limit } });
    } catch (error) {
      next(error);
    }
  }

  async createComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { postId } = commentPostParamsSchema.parse(req.params);
      const { content } = createCommentBodySchema.parse(req.body);
      const data = await this.commentService.createComment(postId, req.user!.userId, content);
      return res.status(201).json({ success: true, message: "Comment created successfully", data });
    } catch (error) {
      next(error);
    }
  }

  async listReplies(req: Request, res: Response, next: NextFunction) {
    try {
      const { commentId } = commentIdParamsSchema.parse(req.params);
      const { page, limit } = listCommentsQuerySchema.parse(req.query);
      const data = await this.commentService.listReplies(
        commentId,
        req.user!.userId,
        page,
        limit,
      );
      return res.status(200).json({
        success: true,
        message: "Replies retrieved successfully",
        data: { ...data, page, limit },
      });
    } catch (error) {
      next(error);
    }
  }

  async createReply(req: Request, res: Response, next: NextFunction) {
    try {
      const { commentId } = commentIdParamsSchema.parse(req.params);
      const { content } = createCommentBodySchema.parse(req.body);
      const data = await this.commentService.createReply(
        commentId,
        req.user!.userId,
        content,
      );
      return res.status(201).json({
        success: true,
        message: "Reply created successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { commentId } = commentIdParamsSchema.parse(req.params);
      await this.commentService.deleteComment(commentId, req.user!.userId);
      return res.status(200).json({ success: true, message: "Comment deleted successfully" });
    } catch (error) {
      next(error);
    }
  }

  async likeComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { commentId } = commentIdParamsSchema.parse(req.params);
      const data = await this.commentService.likeComment(commentId, req.user!.userId);
      return res.status(200).json({ success: true, message: "Comment liked successfully", data });
    } catch (error) {
      next(error);
    }
  }

  async unlikeComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { commentId } = commentIdParamsSchema.parse(req.params);
      const data = await this.commentService.unlikeComment(commentId, req.user!.userId);
      return res.status(200).json({ success: true, message: "Comment unliked successfully", data });
    } catch (error) {
      next(error);
    }
  }
}
