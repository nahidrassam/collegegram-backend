import { PostRepository } from "../repositories/PostRepository";
import type { CreatePostInput, UpdatePostInput } from "../types/post.types";
import { AppError } from "../utils/AppError";
import { unlink } from "node:fs/promises";
import path from "node:path";
export class PostService {
  constructor(private readonly postRepo: PostRepository) {}
  // get post for auth user with pagination
  async getUserPosts(page: number, limit: number, userId: number) {
    if (
      Number.isInteger(page) &&
      Number.isInteger(limit) &&
      page > 0 &&
      limit <= 50 &&
      limit > 0
    ) {
      const skip = (page - 1) * limit;
      return this.postRepo.findPostsByUserId(skip, limit, userId);
    }
    throw new AppError("Invalid page or limit values", 400);
  }
  // find post by id (read)
  async findPostById(postId: number, userId: number) {
    const post = await this.postRepo.findPostById(postId, userId);
    if (!post) {
      throw new AppError("Post not found", 404);
    }
    return post;
  }
  // create post
  async createPost(postData: CreatePostInput, uploadedFilePaths: string[]) {
    try {
      if (!Array.isArray(postData.imageUrls)) {
        throw new AppError("Images must be provided as an array", 400);
      }
      if (postData.imageUrls.length === 0) {
        throw new AppError("At least one image is required", 400);
      }
      if (postData.imageUrls.length > 10) {
        throw new AppError("Maximum 10 images are allowed", 400);
      }
      postData.hashtags = postData.hashtags ?? [];
      if (!Array.isArray(postData.hashtags)) {
        throw new AppError("hashtags must be provided as an array", 400);
      }

      postData.hashtags = postData.hashtags.map((hashtag) =>
        hashtag.trim().toLowerCase().replace(/\s+/g, "").replace(/^#+/, ""),
      );
      postData.hashtags = postData.hashtags.filter((hashtag) => hashtag !== "");
      if (postData.hashtags.some((hashtag) => hashtag.length > 100)) {
        throw new AppError("Hashtag cannot exceed 100 characters", 400);
      }
      const uniqueHashtags = [...new Set(postData.hashtags)];
      postData.hashtags = uniqueHashtags;
      if (postData.hashtags?.length > 30) {
        throw new AppError("Maximum 30 hashtags are allowed", 400);
      }
      return await this.postRepo.createPost(postData);
    } catch (error) {
      await Promise.allSettled(
        uploadedFilePaths.map((filePath) => unlink(filePath)),
      );
      throw error;
    }
  }
  // update post
  async updatePost(
    postId: number,
    userId: number,
    updateData: UpdatePostInput,
    uploadedFilePaths: string[],
  ) {
    try {
      if (updateData.imageUrls !== undefined) {
        if (!Array.isArray(updateData.imageUrls)) {
          throw new AppError("Images must be provided as an array", 400);
        }

        if (updateData.imageUrls.length === 0) {
          throw new AppError("At least one image is required", 400);
        }

        if (updateData.imageUrls.length > 10) {
          throw new AppError("Maximum 10 images are allowed", 400);
        }
      }

      if (updateData.hashtags !== undefined) {
        if (!Array.isArray(updateData.hashtags)) {
          throw new AppError("hashtags must be provided as an array", 400);
        }

        updateData.hashtags = updateData.hashtags.map((hashtag) =>
          hashtag.trim().toLowerCase().replace(/\s+/g, "").replace(/^#+/, ""),
        );

        updateData.hashtags = updateData.hashtags.filter(
          (hashtag) => hashtag !== "",
        );

        if (updateData.hashtags.some((hashtag) => hashtag.length > 100)) {
          throw new AppError("Hashtag cannot exceed 100 characters", 400);
        }

        updateData.hashtags = [...new Set(updateData.hashtags)];

        if (updateData.hashtags.length > 30) {
          throw new AppError("Maximum 30 hashtags are allowed", 400);
        }
      }

      const result = await this.postRepo.updatePost(postId, userId, updateData);

      if (!result) {
        throw new AppError("Post not found or user is not the owner", 404);
      }

      const { updatedPost, oldImageUrls } = result;
      if (!updatedPost) {
        throw new AppError("Post not found", 404);
      }

      if (updateData.imageUrls !== undefined) {
        const oldFilePaths = oldImageUrls.map((imageUrl) =>
          path.join(process.cwd(), "uploads", "posts", path.basename(imageUrl)),
        );

        await Promise.allSettled(
          oldFilePaths.map((filePath) => unlink(filePath)),
        );
      }

      return updatedPost;
    } catch (error) {
      await Promise.allSettled(
        uploadedFilePaths.map((filePath) => unlink(filePath)),
      );

      throw error;
    }
  }

  // delete post (owner only); removes uploaded media files from disk as well
  async deletePost(postId: number, userId: number) {
    const imageUrls = await this.postRepo.deletePost(postId, userId);

    if (imageUrls === null) {
      throw new AppError("Post not found or user is not the owner", 404);
    }

    const filePaths = imageUrls.map((imageUrl) =>
      path.join(process.cwd(), "uploads", "posts", path.basename(imageUrl)),
    );

    await Promise.allSettled(filePaths.map((filePath) => unlink(filePath)));
  }
}
