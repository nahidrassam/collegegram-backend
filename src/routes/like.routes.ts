import { Router } from "express";
import { LikeController } from "../controllers/like.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { LikeRepository } from "../repositories/like.repository";
import { LikeService } from "../services/like.service";

const router = Router();

const likeRepository = new LikeRepository();
const likeService = new LikeService(likeRepository);
const likeController = new LikeController(likeService);

router.put(
  "/posts/:postId/like",
  authMiddleware,
  likeController.likePost.bind(likeController),
);

router.delete(
  "/posts/:postId/like",
  authMiddleware,
  likeController.unlikePost.bind(likeController),
);

export default router;
