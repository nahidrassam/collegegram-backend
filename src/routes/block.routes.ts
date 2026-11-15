
import { Router } from "express";

import {
  blockUserController,
  unblockUserController,
} from "../controllers/block.controller";

import { authMiddleware } from "../middlewares/auth-validation.middleware";

const router = Router();

router.use(authMiddleware);

router.post("/:userId", blockUserController);
router.delete("/:userId", unblockUserController);

export default router;
