import { signupController } from "../controllers/auth.controller";
import { Router } from "express";

const router = Router();

router.post("/signup" ,signupController)

export default router;