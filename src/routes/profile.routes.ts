import { Router } from "express";
import { ProfileController } from "../controllers/profile.controller";
import { ProfileServices } from "../services/profile.service";
import { ProfileRepository } from "../repositories/profile.repository";
import { RegisterRepository } from "../repositories/register.repository";
import { PostRepository } from "../repositories/PostRepository";
import {
  authMiddleware,
  validatProfileData,
} from "../middlewares/auth-validation.middleware";
import { profileUpload } from "../middlewares/upload.middleware";
import { profileLikeStateMiddleware } from "../middlewares/profile-like-state.middleware";

const userRepository = new RegisterRepository();
const profileRepository = new ProfileRepository();
const postRepository = new PostRepository();
const profileServices = new ProfileServices(
  profileRepository,
  userRepository,
  postRepository
);
const profileController = new ProfileController(profileServices);



const router = Router();

//Profile
router.get("/profile", authMiddleware, profileController.getProfile);
router.put(
  "/profile",
  authMiddleware,
  profileUpload.single("profile_pic"),
  validatProfileData,
  profileController.creatOrUpdateProfile,
);



router.get(
  "/profile/:username",
  authMiddleware,
  profileLikeStateMiddleware,
  profileController.getOtherUserProfile,
); 


export default router;



