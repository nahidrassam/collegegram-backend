import type { Request, Response } from "express";
import { signupUser } from "../services/auth.service";
import { loginUser } from "../services/auth.service";


export async function signup(
    req: Request,
    res: Response,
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


export async function login(
    req: Request,
    res: Response,
) {
    try {
        const token = await loginUser(req.body);

        console.log(token)
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid username/email or password",
        })
    }
}