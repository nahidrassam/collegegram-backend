import { signup, login } from "../controllers/auth.controller";
import { Router } from "express";
import { validateLoginInput, validateSignupInput } from "../middlewares/auth-validation.middleware";

const router = Router();

router.post("/signup" ,validateSignupInput, signup)
router.post("/login", validateLoginInput, login)
export default router;