import { Router } from "express";
import { StoryRepository } from "../repositories/story.repository";
import { StoryService } from "../services/story.service";
import { StoryController } from "../controllers/story.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { storyUpload } from "../middlewares/upload.middleware";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "../services/notifications.service";

const router = Router();

const storyRepository = new StoryRepository();
const notificationsService = new NotificationsService(
  new NotificationsRepository(),
);
const storyService = new StoryService(storyRepository, notificationsService);
const storyController = new StoryController(storyService);

// Create story (IMAGE/TEXT)
router.post(
  "/stories",
  authMiddleware,
  storyUpload.single("media"),
  storyController.createStory.bind(storyController),
);

// Get the authenticated user's active stories
router.get(
  "/stories/me",
  authMiddleware,
  storyController.getMyStories.bind(storyController),
);

// Get the story feed (own + followed users' active stories, grouped by author)
router.get(
  "/stories/feed",
  authMiddleware,
  storyController.getFeed.bind(storyController),
);

// Get a specific user's active stories
router.get(
  "/stories/user/:userId",
  authMiddleware,
  storyController.getUserStories.bind(storyController),
);

// Get a single story (records a view as a side effect)
router.get(
  "/stories/:storyId",
  authMiddleware,
  storyController.getStory.bind(storyController),
);

// Reply to a story slide (creates a STORY_REPLY direct message)
router.post(
  "/stories/:storyId/reply",
  authMiddleware,
  storyController.replyToStory.bind(storyController),
);

// Like or unlike a story
router.put(
  "/stories/:storyId/like",
  authMiddleware,
  storyController.likeStory.bind(storyController),
);
router.delete(
  "/stories/:storyId/like",
  authMiddleware,
  storyController.unlikeStory.bind(storyController),
);
router.get(
  "/stories/:storyId/like",
  authMiddleware,
  storyController.getStoryLikeStatus.bind(storyController),
);
router.get(
  "/stories/:storyId/likes",
  authMiddleware,
  storyController.getStoryLikers.bind(storyController),
);

// Record a view on a story
router.post(
  "/stories/:storyId/view",
  authMiddleware,
  storyController.recordView.bind(storyController),
);

// Get viewers of a story (owner only)
router.get(
  "/stories/:storyId/viewers",
  authMiddleware,
  storyController.getViewers.bind(storyController),
);

// Delete a story (owner only)
router.delete(
  "/stories/:storyId",
  authMiddleware,
  storyController.deleteStory.bind(storyController),
);

export default router;
