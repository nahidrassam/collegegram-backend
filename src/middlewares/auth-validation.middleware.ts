import type { Request, Response, NextFunction } from "express";
import { loginSchema, signupSchema } from "../schemas/auth.schema";


export function validateSignupInput(req: Request, res: Response, next: NextFunction) {
    const result = signupSchema.safeParse(req.body) 
    if (result.success) {
        req.body = result.data;
        next();
    } else {
        res.status(400).json({
            success: false,
            message: "Invalid input"
        })
    }
}


export function validateLoginInput(req: Request, res: Response, next: NextFunction) {
    const result = loginSchema.safeParse(req.body) 
    if (result.success) {   
        req.body = result.data;
        next();
    } else {
        res.status(400).json({
            success: false,
            message: "Invalid or missing credentials"
        })
    }
}