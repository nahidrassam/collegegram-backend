import { Router } from "express";
import { LikeController } from "../controllers/like.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { LikeRepository } from "../repositories/like.repository";
import { LikeService } from "../services/like.service";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "../services/notifications.service";

const router = Router();

const likeRepository = new LikeRepository();
const likeService = new LikeService(
  likeRepository,
  new NotificationsService(new NotificationsRepository()),
);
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
