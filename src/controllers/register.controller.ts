import { NextFunction, Request, Response } from "express";
import { RegisterServices } from "../services/register.service";
import { emailSchema, userSchema } from "../schemas/reset-pass-schema";
import { sendOtpSchema, verifyOtpSchema } from "../schemas/OtpSchema";
import { sendResetOtpSchema } from "../schemas/OtpSchema";

import { z } from "zod";

export class RegisterController {
  constructor(private readonly userService: RegisterServices) {}

  //SIGNUP
  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.userService.signupUser(req.body);
      await this.userService.sendOtp(req.body.email);
      res.status(201).json({
        success: true,
        message: "User created successfully",
      });
    } catch (error) {
      next(error);
    }
  };

  //LOGIN
  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = await this.userService.loginUser(req.body);

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token: token,
      });
    } catch (error) {
      next(error);
    }
  };

  //OTP SENDING
  sendOtp = async (req: Request, res: Response, next: NextFunction) => {
    const validatedData = sendOtpSchema.parse(req.body);
    await this.userService.sendOtp(validatedData.email);

    res.status(200).json({
      message: "Otp sent successfully",
    });
    next();
  };

  verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
    const validatedData = verifyOtpSchema.parse(req.body);
    const token = await this.userService.verifyOtp(
      validatedData.email,
      validatedData.code,
    );

    res.status(200).json({
      message: "Otp verified successfully",
      token: token,
    });
    next();
  };

  sendResetOtp = async (req: Request, res: Response, next: NextFunction) => {
    const validatedData = sendResetOtpSchema.parse(req.body);
    await this.userService.sendResetOtp(validatedData.email);

    res.status(200).json({
      message: "Password reset code sent successfully",
    });
    next();
  };

  //RESET PASS
  checkEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email } = z.object({ email: emailSchema }).parse(req.body);
    res.json(await this.userService.sendSuccess(email));

    next();
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    const { otp_code, password, email } = userSchema.parse(req.body);
    res.json(await this.userService.updatePassword(email, password, otp_code));

    next();
  };
}
