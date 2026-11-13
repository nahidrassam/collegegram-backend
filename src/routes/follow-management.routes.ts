import { Router } from "express";
import { FollowManagementController } from "../controllers/follow-management.controller";
import { FollowManagementService } from "../services/follow-management.service";
import { FollowManagementRepository } from "../repositories/follow-management.repository";
import {
  authMiddleware,
  validateUserIdParam,
} from "../middlewares/auth-validation.middleware";

const followRepository = new FollowManagementRepository();
const followService = new FollowManagementService(followRepository);
const followController = new FollowManagementController(followService);

const router = Router();

router.post(
  "/users/:userId/follow",
  authMiddleware,
  validateUserIdParam,
  followController.followUser,
);
router.delete(
  "/users/:userId/follow",
  authMiddleware,
  validateUserIdParam,
  followController.unfollowUser,
);

router.post(
  "/follow-requests/:userId/accept",
  authMiddleware,
  validateUserIdParam,
  followController.acceptFollowReq,
);
router.delete(
  "/follow-requests/:userId",
  authMiddleware,
  validateUserIdParam,
  followController.rejectFollowReq,
);

export default router;
