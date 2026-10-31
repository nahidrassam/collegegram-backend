import { Router } from "express"
import { OtpController } from "../controllers/OtpControllers"

const router = Router();
const otpController = new OtpController();

router.post("/send-otp", otpController.sendOtp.bind(otpController));
router.post("/verify-otp", otpController.verifyOtp.bind(otpController));
router.post("/reset-request", otpController.sendResetOtp.bind(otpController));

export default router;