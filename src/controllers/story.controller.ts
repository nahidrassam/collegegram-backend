import type { Request, Response, NextFunction } from "express";
import { StoryService } from "../services/story.service";
import { removeFile } from "../utils/removeFile";
import {
  createStorySchema,
  storyIdSchema,
  storyLikersQuerySchema,
  storyReplySchema,
  storyUserIdParamSchema,
} from "../schemas/story.schema";

export class StoryController {
  constructor(private readonly storyService: StoryService) {}

  // POST /stories
  async createStory(req: Request, res: Response, next: NextFunction) {
    // Tracks whether the service has taken ownership of the uploaded file.
    // If an error occurs before that point (e.g. body validation), the
    // controller is responsible for cleaning up the already-uploaded file.
    let serviceStarted = false;

    try {
      const validated = createStorySchema.parse(req.body);
      const userId = req.user!.userId;

      const file = req.file;
      const mediaUrl = file ? `/uploads/stories/${file.filename}` : undefined;

      if ((validated.type === "IMAGE" || validated.type === "VIDEO") && !file) {
        return res.status(400).json({
          success: false,
          message: "A media file is required for this story type",
        });
      }

      serviceStarted = true;
      const story = await this.storyService.createStory(
        {
          userId,
          type: validated.type,
          text: validated.text,
          isCloseFriends: validated.isCloseFriends,
          mediaUrl,
        },
        file?.path,
      );

      return res.status(201).json({
        success: true,
        message: "Story created successfully",
        data: story,
      });
    } catch (error) {
      if (!serviceStarted) {
        await removeFile(req.file?.path);
      }
      next(error);
    }
  }

  // GET /stories/me
  async getMyStories(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const stories = await this.storyService.getMyStories(userId);

      return res.status(200).json({
        success: true,
        message: "Stories retrieved successfully",
        data: stories,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/feed
  async getFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const feed = await this.storyService.getFeed(userId);

      return res.status(200).json({
        success: true,
        message: "Story feed retrieved successfully",
        data: feed,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/user/:userId
  async getUserStories(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId: authorId } = storyUserIdParamSchema.parse(req.params);
      const viewerId = req.user!.userId;
      const stories = await this.storyService.getUserStories(authorId, viewerId);

      return res.status(200).json({
        success: true,
        message: "Stories retrieved successfully",
        data: stories,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/:storyId
  async getStory(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const viewerId = req.user!.userId;
      const story = await this.storyService.getStory(storyId, viewerId);

      return res.status(200).json({
        success: true,
        message: "Story retrieved successfully",
        data: story,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /stories/:storyId/reply
  async replyToStory(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const { text } = storyReplySchema.parse(req.body);
      const data = await this.storyService.replyToStory(
        storyId,
        req.user!.userId,
        text,
      );

      return res.status(201).json({
        success: true,
        message: "Story reply sent successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /stories/:storyId/like
  async likeStory(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const data = await this.storyService.likeStory(storyId, req.user!.userId);

      return res.status(200).json({
        success: true,
        message: "Story liked successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /stories/:storyId/like
  async unlikeStory(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const data = await this.storyService.unlikeStory(storyId, req.user!.userId);

      return res.status(200).json({
        success: true,
        message: "Story unliked successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/:storyId/like
  async getStoryLikeStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const data = await this.storyService.getStoryLikeStatus(storyId, req.user!.userId);

      return res.status(200).json({
        success: true,
        message: "Story like status retrieved successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/:storyId/likes (owner only)
  async getStoryLikers(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const { page, limit } = storyLikersQuerySchema.parse(req.query);
      const data = await this.storyService.getStoryLikers(
        storyId,
        req.user!.userId,
        page,
        limit,
      );

      return res.status(200).json({
        success: true,
        message: "Story likers retrieved successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /stories/:storyId/view
  async recordView(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const viewerId = req.user!.userId;
      await this.storyService.recordView(storyId, viewerId);

      return res.status(200).json({
        success: true,
        message: "Story view recorded successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /stories/:storyId/viewers
  async getViewers(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const viewerId = req.user!.userId;
      const viewers = await this.storyService.getViewers(storyId, viewerId);

      return res.status(200).json({
        success: true,
        message: "Story viewers retrieved successfully",
        data: viewers,
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /stories/:storyId
  async deleteStory(req: Request, res: Response, next: NextFunction) {
    try {
      const { storyId } = storyIdSchema.parse(req.params);
      const viewerId = req.user!.userId;
      await this.storyService.deleteStory(storyId, viewerId);

      return res.status(200).json({
        success: true,
        message: "Story deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
