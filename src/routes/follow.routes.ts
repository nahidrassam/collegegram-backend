import { Router } from "express";
import { FollowController } from "../controllers/follow.controller";
import { FollowServices } from "../services/follow.service";
import { FollowRepository } from "../repositories/follow.repository";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { PrivatPublicRepository } from "../repositories/privatPublic.repository";

const router = Router();
const folowRepository = new FollowRepository();
const privatPublicRepository = new PrivatPublicRepository();
const folowServices = new FollowServices(
  folowRepository,
  privatPublicRepository,
);
const folowController = new FollowController(folowServices);

router.get(
  "/api/users/:userId/followers",
  authMiddleware,
  folowController.getFollowers,
);
router.get(
  "/api/users/:userId/followings",
  authMiddleware,
  folowController.getFollowings,
);
router.get(
  "/api/users/:userId/followersCount",
  authMiddleware,
  folowController.followersCount,
);
router.get(
  "/api/users/:userId/followingsCount",
  authMiddleware,
  folowController.followingsCount,
);

export default router;
