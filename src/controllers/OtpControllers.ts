import { Request, Response, NextFunction } from "express";
import { OtpService } from "../services/OtpServices";



export class OtpController {

  private otpService = new OtpService();

  async sendOtp (
    req: Request,
    res: Response,
    next: NextFunction
  ) {

  
    try {
      const { email } = req.body
          
      
      if (!email) {
        throw new Error("Email is required")
      }

      await this.otpService.sendOtp(email)

      res.status(200).json({
        message: "Otp sent successfully",
      });

    } catch (error) {
      next(error)

    }
    


  }

}