import { Router } from "express";
import { RegisterRepository } from "../repositories/register.repository";
import { RegisterServices } from "../services/register.service";
import { RegisterController } from "../controllers/register.controller";
import {
  validateLoginInput,
  validateSignupInput,
} from "../middlewares/auth-validation.middleware";

const userRepository = new RegisterRepository();
const userService = new RegisterServices(userRepository);
const userController = new RegisterController(userService);

const router = Router();

//SIGNUP/LOGIN
router.post("/signup", validateSignupInput, userController.signup);
router.post("/login", validateLoginInput, userController.login);

//OTP
router.post("/send-otp", userController.sendOtp);
router.post("/verify-otp", userController.verifyOtp);
router.post("/reset-request", userController.sendResetOtp);

//RESET
router.post("/reset/request", userController.checkEmail);
router.patch("/reset/newpass", userController.updatePassword);

export default router;
