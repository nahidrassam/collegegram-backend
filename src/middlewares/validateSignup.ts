import type { Request, Response, NextFunction } from "express";
import { signupSchema } from "../schemas/auth.schema";


export function validateSignupData(req: Request, res: Response, next: NextFunction) {
    const result = signupSchema.safeParse(req.body) 
    if (result.success) {
        next();
    } else {
        next(result.error)
    }
}