import { Request, Response } from "express";
import { OtpService } from "../services/OtpServices";
import { sendOtpSchema, verifyOtpSchema } from "../schemas/OtpSchema";
import { ZodError } from "zod";
import { sendResetOtpSchema } from "../schemas/OtpSchema";
import { AppError } from "../utils/AppError";

export class OtpController {

  private otpService = new OtpService();

  async sendOtp(
    req: Request,
    res: Response,
  ) {

    try {

      const validatedData = sendOtpSchema.parse(req.body);
      await this.otpService.sendOtp(validatedData.email);

      res.status(200).json({
        message: "Otp sent successfully",
      });

    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: "Invalid input"
        });
      } else if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
      } else {
        res.status(500).json({
          message: "Internal server error"
        });
      }

    }

  };


  async verifyOtp(req: Request, res: Response) {

    try {
      const validatedData = verifyOtpSchema.parse(req.body);
      const token = await this.otpService.verifyOtp(validatedData.email, validatedData.code);

      res.status(200).json({
        "message": "Otp verified successfully",
        "token": token
      });

    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          message: "Invalid input"
        });
      } else if (error instanceof AppError) {
        res.status(error.statusCode).json({
          message: error.message
        });
      } else {
        res.status(500).json({
          message: "Internal server error"
        });
      }
    }

  };


  async sendResetOtp(req: Request, res: Response) {
  try {
    const validatedData = sendResetOtpSchema.parse(req.body);
    await this.otpService.sendResetOtp(validatedData.email);

    res.status(200).json({
      message: "Password reset code sent successfully",
    });

  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        message: "Invalid input",
      });
    } else if (error instanceof AppError) {
      res.status(error.statusCode).json({
        message: error.message,
      });
    } else {
      res.status(500).json({
        message: "Internal server error",
      });
    }
  }};
}
