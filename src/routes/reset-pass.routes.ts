import { Router } from "express";
import { ResetUserRepository } from "../repositories/reset-pass.repository";
import { ResetUserServices } from "../services/reset-pass.service";
import { ResetUserController } from "../controllers/reset-pass.controller";
import { OtpService } from "../services/OtpServices";


const userRepository = new ResetUserRepository();
const userService = new ResetUserServices(userRepository, new OtpService());
const userController = new ResetUserController(userService);

const router = Router();

router.post("/reset/request", userController.checkEmail);
router.patch("/reset/newpass", userController.updatePassword);

export default router;
