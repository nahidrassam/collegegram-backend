import { Router } from "express";
import { HomeRepository } from "../repositories/HomeRepository";
import { HomeService } from "../services/home.service";
import { HomefeedController } from "../controllers/home.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { validateHomeFeed } from "../middlewares/home-validation.middleware";
const router = Router();
const homeRepository = new HomeRepository();
const homeService = new HomeService(homeRepository);
const homeController = new HomefeedController(homeService);
router.get(
  "/homefeed",
  authMiddleware,
  validateHomeFeed,
  homeController.getHomeFeed.bind(homeController),
);
export default router;
