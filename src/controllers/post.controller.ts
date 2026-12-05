import type { Request, Response, NextFunction } from "express";
import { PostService } from "../services/post.service";
import {
  getMyPostsSchema,
  createPostSchema,
  readPostSchema,
  updatePostSchema,
} from "../schemas/post-schema";
import { unlink } from "node:fs/promises";
import type { UpdatePostInput } from "../types/post.types";

export class PostController {
  constructor(private readonly postService: PostService) {}

  // get post for auth user
  async getMyPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = getMyPostsSchema.parse(req.query);
      const { page, limit } = validatedData;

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

  // create post
  async createPost(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createPostSchema.parse(req.body);

      const { caption, link, hashtags, isCloseFriends, commentsDisabled } =
        validatedData;

      const userId = req.user!.userId;

      const files = Array.isArray(req.files) ? req.files : [];

      if (files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one image is required",
        });
      }

      const imageUrls = files.map((file) => `/uploads/posts/${file.filename}`);

      const uploadedFilePaths = files.map((file) => file.path);

      const post = await this.postService.createPost(
        {
          userId,
          caption,
          imageUrls,
          link,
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

  //read post
  async readPost(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = readPostSchema.parse(req.params);
      const { postId } = validatedData;
      const userId = req.user!.userId;
      const post = await this.postService.findPostById(postId, userId);

      return res.status(200).json({
        success: true,
        message: "Post retrieved successfully",
        data: post,
      });
    } catch (error) {
      next(error);
    }
  }
  // update post
  async updatePost(req: Request, res: Response, next: NextFunction) {
    const files = Array.isArray(req.files) ? req.files : [];
    let serviceStarted = false;
    try {
      const validatedData = readPostSchema.parse(req.params);
      const { postId } = validatedData;
      const validatedBody = updatePostSchema.parse(req.body);

      const imageUrls =
        files.length > 0
          ? files.map((file) => `/uploads/posts/${file.filename}`)
          : undefined;
      const uploadedFilePaths = files.map((file) => file.path);
      const userId = req.user!.userId;
      const updateData: UpdatePostInput = {
        caption: validatedBody.caption,
        link: validatedBody.link,
        hashtags: validatedBody.hashtags,
        isCloseFriends: validatedBody.isCloseFriends,
        commentsDisabled: validatedBody.commentsDisabled,
        imageUrls,
      };
      serviceStarted = true;
      const result = await this.postService.updatePost(
        postId,
        userId,
        updateData,
        uploadedFilePaths,
      );
      return res.status(200).json({
        success: true,
        message: "Post updated successfully",
        data: result,
      });
    } catch (error) {
      if (!serviceStarted) {
        await Promise.allSettled(files.map((file) => unlink(file.path)));
      }

      next(error);
    }
  }

  // delete post
  async deletePost(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = readPostSchema.parse(req.params);
      const { postId } = validatedData;
      const userId = req.user!.userId;

      await this.postService.deletePost(postId, userId);

      return res.status(200).json({
        success: true,
        message: "Post deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
