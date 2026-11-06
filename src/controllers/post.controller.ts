import type { Request, Response, NextFunction } from "express";
import { PostService } from "../services/post.service";

export class PostController {
  constructor(private readonly postService: PostService) {}
  // Get posts authenticated user
  async getMyPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const userId = req.user!.userId;

      const posts = await this.postService.getUserPosts(page, limit, userId);

      return res.status(200).json({
        success: true,
        message: "Posts retrieved successfully",
        data: posts,
        pagination: {
          page,
          limit,
        },
      });
    } catch (error) {
      next(error);
    }
  }
  // Create post
  async createPost(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const files = Array.isArray(req.files) ? req.files : [];
      const caption = req.body.caption;
      const rawHashtags = req.body.hashtags;
      const hashtags = Array.isArray(rawHashtags)
        ? rawHashtags
        : typeof rawHashtags === "string" && rawHashtags.trim()
          ? [rawHashtags]
          : [];

      const isCloseFriends = req.body.isCloseFriends === "true";
      const commentsDisabled = req.body.commentsDisabled === "true";

      const imageUrls = files.map((file) => `/uploads/posts/${file.filename}`);

      const uploadedFilePaths = files.map((file) => file.path);

      const post = await this.postService.createPost(
        {
          userId,
          caption,
          imageUrls,
          hashtags,
          isCloseFriends,
          commentsDisabled,
        },
        uploadedFilePaths,
      );

      return res.status(201).json({
        success: true,
        message: "Post created successfully",
        data: post,
      });
    } catch (error) {
      next(error);
    }
  }
}
