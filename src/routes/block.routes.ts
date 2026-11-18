
import { Router } from "express";

import {
  blockUserController,
  unblockUserController,
} from "../controllers/block.controller";

import {
  authMiddleware,
  validateUserIdParam,
} from "../middlewares/auth-validation.middleware";

const router = Router();

router.use(authMiddleware);

router.post("/:userId", validateUserIdParam, blockUserController);
router.delete("/:userId", validateUserIdParam, unblockUserController);

export default router;
