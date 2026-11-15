import { Router } from "express";

import {
  addCloseFriendController,
  removeCloseFriendController,
} from "../controllers/closeFriend.controller";

import { authMiddleware } from "../middlewares/auth-validation.middleware";

const router = Router();

router.use(authMiddleware);

router.post("/:userId", addCloseFriendController);
router.delete("/:userId", removeCloseFriendController);

export default router;