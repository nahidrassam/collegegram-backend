import { Router } from "express";
import { SharePostRepository } from "../repositories/share-post.repository";
import { PostRepository } from "../repositories/PostRepository";
import { SharePostService } from "../services/share-post.service";
import { SharePostController } from "../controllers/share-post.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";

const router = Router();

const sharePostRepository = new SharePostRepository();
const postRepository = new PostRepository();
const sharePostService = new SharePostService(
  sharePostRepository,
  postRepository,
);
const sharePostController = new SharePostController(sharePostService);

router.post(
  "/posts/share",
  authMiddleware,
  sharePostController.sharePost.bind(sharePostController),
);

export default router;
