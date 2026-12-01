import { Router } from "express";
import { PostRepository } from "../repositories/PostRepository";
import { PostService } from "../services/post.service";
import { PostController } from "../controllers/post.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import upload from "../middlewares/upload.middleware";

const router = Router();

const postRepository = new PostRepository();
const postService = new PostService(postRepository);
const postController = new PostController(postService);

router.get(
  "/users/me/posts",
  authMiddleware,
  postController.getMyPosts.bind(postController),
);

router.post(
  "/posts",
  authMiddleware,
  upload.array("images", 10),
  postController.createPost.bind(postController),
);

router.get(
  "/posts/:postId",
  authMiddleware,
  postController.readPost.bind(postController),
);

router.put(
  "/posts/:postId",
  authMiddleware,
  upload.array("images", 10),
  postController.updatePost.bind(postController),
);

router.delete(
  "/posts/:postId",
  authMiddleware,
  postController.deletePost.bind(postController),
);
export default router;
