import { signup } from "../controllers/auth.controller";
import { Router } from "express";
import { validateSignupInput } from "../middlewares/auth-validation.middleware";

const router = Router();

router.post("/signup" ,validateSignupInput, signup)

export default router;