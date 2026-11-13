import { Router } from "express";
import { PrivacyRepository } from "../repositories/privacy.repository";
import { PrivacyService } from "../services/privacy.service";
import { PrivacyController } from "../controllers/privacy.controller";
import { authMiddleware, validatePrivacyInput } from "../middlewares/auth-validation.middleware";

const privacyRepository = new PrivacyRepository();
const privacyService = new PrivacyService(privacyRepository);
const privacyController = new PrivacyController(privacyService);

const router = Router();

router.patch("/privacy",
   authMiddleware,
    validatePrivacyInput, 
    privacyController.updatePrivacy,);


export default router;