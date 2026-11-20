import { Router } from "express";
import { FollowManagementController } from "../controllers/follow-management.controller";
import { FollowManagementService } from "../services/follow-management.service";
import { FollowManagementRepository } from "../repositories/follow-management.repository";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "../services/notifications.service";
import {
  authMiddleware,
  validateUserIdParam,
} from "../middlewares/auth-validation.middleware";

const notificationsRepository = new NotificationsRepository();
const notificationsService = new NotificationsService(notificationsRepository);
const followRepository = new FollowManagementRepository();
const followService = new FollowManagementService(
  followRepository,
  notificationsService,
);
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
