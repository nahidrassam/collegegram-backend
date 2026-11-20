
import { Router } from "express";
import { ExploreRepository } from "../repositories/ExploreRepository";
import { ExploreService } from "../services/explore.service";
import { ExploreController } from "../controllers/explore.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import {
  validateExplorePosts,
  validateHashtagPosts,
} from "../middlewares/explore-validation.middleware";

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

export default router;
