import { Request, Response } from "express";
import { OtpService, AppError } from "../services/OtpServices";
import validator from "validator";
import { sendOtpSchema, verifyOtpSchema } from "../schemas/OtpSchema";



export class OtpController {

  private otpService = new OtpService();

  async sendOtp (
    req: Request,
    res: Response,
  ) {

  
    try {
      const { email } = req.body
     
          
      
      if (!email) {
        throw new AppError("Email is required", 400)
      }

      if (!validator.isEmail(email)) {
        throw new AppError("Invalid email format", 400)
      }

      await this.otpService.sendOtp(email)

      res.status(200).json({
        message: "Otp sent successfully",
      });

    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({message: error.message});
      } else {
        res.status(500).json({
          message: "Internal server error"
        })
      }

    }

  };


  async verifyOtp (req: Request, res: Response) {


    try {
      const { email, code } = req.body

      if (!email) {
          throw new AppError("Email is required", 400)
        }

      if (!validator.isEmail(email)) {
        throw new AppError("Invalid email format", 400)
      }



      if (!code) {
          throw new AppError("OtpCode is required", 400)
        }

      const token = await this.otpService.verifyOtp(email, code)

      res.status(200).json({
        "message": "Otp verified successfully",
        "token": token
      }); } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          message: error.message
        });
      } else {
        res.status(500).json({
          message: "Internal server error"
        })

      }
    }



  };
}