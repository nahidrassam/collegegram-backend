
import { Router } from "express";
import { ExploreRepository } from "../repositories/ExploreRepository";
import { ExploreService } from "../services/explore.service";
import { ExploreController } from "../controllers/explore.controller";
import { searchHistoryController } from "../controllers/searchHistory.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import {
  validateExplorePosts,
  validateHashtagPosts,
  validateSaveSearchHistory,
  validateRecentProfileVisitUser,
} from "../middlewares/explore-validation.middleware";
import { recentProfileVisitController } from "../controllers/recentProfileVisit.controller";

const router = Router();

const exploreRepository = new ExploreRepository();
const exploreService = new ExploreService(exploreRepository);
const exploreController = new ExploreController(exploreService);

router.get(
  "/",
  authMiddleware,
  validateExplorePosts,
  exploreController.getExplorePosts.bind(exploreController),
);

router.get(
  "/hashtags/:hashtagId/posts",
  authMiddleware,
  validateHashtagPosts,
  exploreController.getHashtagPosts.bind(exploreController),
);

router.post(
  "/history",
  authMiddleware,
  validateSaveSearchHistory,
  searchHistoryController.saveSearch.bind(searchHistoryController),
);

router.get(
  "/history",
  authMiddleware,
  searchHistoryController.getHistory.bind(searchHistoryController),
);

router.delete(
  "/history",
  authMiddleware,
  searchHistoryController.clearHistory.bind(searchHistoryController),
);

router.delete(
  "/history/:id",
  authMiddleware,
  searchHistoryController.deleteHistoryItem.bind(searchHistoryController),
);

router.post(
  "/recent-users/:userId",
  authMiddleware,
  validateRecentProfileVisitUser,
  recentProfileVisitController.saveVisit.bind(recentProfileVisitController),
);

router.get(
  "/recent-users",
  authMiddleware,
  recentProfileVisitController.getRecentUsers.bind(recentProfileVisitController),
);

router.delete(
  "/recent-users",
  authMiddleware,
  recentProfileVisitController.clearVisits.bind(recentProfileVisitController),
);

router.delete(
  "/recent-users/:userId",
  authMiddleware,
  validateRecentProfileVisitUser,
  recentProfileVisitController.deleteVisit.bind(recentProfileVisitController),
);

export default router;
