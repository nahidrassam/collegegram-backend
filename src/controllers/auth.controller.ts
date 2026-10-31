import type { Request, Response, NextFunction } from "express";
import { signupUser } from "../services/auth.service";
import { REPLCommand } from "node:repl";

export async function signup(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        await signupUser(req.body);

        res.status(201).json({
            success: true,
            message: "User created successfully",
        });
    } catch (error) {
        res.status(409).json({
            success: false,
            message: "Email or username already exists",
        })
    }
}