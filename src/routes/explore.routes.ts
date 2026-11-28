
import { Router } from "express";
import { ExploreRepository } from "../repositories/ExploreRepository";
import { ExploreService } from "../services/explore.service";
import { ExploreController } from "../controllers/explore.controller";
import { SearchHistoryRepository } from "../repositories/SearchHistoryRepository";
import { SearchHistoryService } from "../services/SearchHistoryService";
import { searchHistoryController } from "../controllers/searchHistory.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import {
  validateExplorePosts,
  validateHashtagPosts,
} from "../middlewares/explore-validation.middleware";
import { recentProfileVisitController } from "../controllers/recentProfileVisit.controller";



const router = Router();

const exploreRepository = new ExploreRepository();
const searchHistoryRepository = new SearchHistoryRepository();
const searchHistoryService = new SearchHistoryService(
  searchHistoryRepository,
);

const exploreService = new ExploreService(
  exploreRepository,
  searchHistoryService,
);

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
  recentProfileVisitController.saveVisit.bind(recentProfileVisitController),
);

router.get(
  "/recent-users",
  authMiddleware,
  recentProfileVisitController.getRecentUsers.bind(recentProfileVisitController),
);



export default router;
