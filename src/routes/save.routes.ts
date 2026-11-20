import { Router } from "express";
import { SaveController } from "../controllers/save.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { SaveRepository } from "../repositories/save.repository";
import { SaveService } from "../services/save.service";

const router = Router();

const saveRepository = new SaveRepository();
const saveService = new SaveService(saveRepository);
const saveController = new SaveController(saveService);

router.put(
  "/posts/:postId/save",
  authMiddleware,
  saveController.savePost.bind(saveController),
);

router.delete(
  "/posts/:postId/save",
  authMiddleware,
  saveController.unsavePost.bind(saveController),
);

router.get(
  "/users/me/saved",
  authMiddleware,
  saveController.getSavedPosts.bind(saveController),
);

export default router;
