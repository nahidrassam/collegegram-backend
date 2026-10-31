
import { OtpRepository } from "../repositories/OtpRepository";
import { randomInt } from "crypto";
import { EmailService } from "./EmailService";
import { TokenService } from "./TokenService";




export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode;
    
  }


}




export class OtpService {
  async sendOtp(email: string) {

    const repository = new OtpRepository();
    const emailService = new EmailService();
    


    const isUser = await repository.findUserByEmail(email);

    if (!isUser) {
      throw new AppError("Invalid credentials", 401);
    }


    const generateOtp: string = String(randomInt(100000, 1000000))
    

    await repository.saveOtp(email, generateOtp);
    await emailService.sendEmail(email, generateOtp);
    
  }





  async verifyOtp(email: string, code: string) {
    const repository = new OtpRepository();
    const tokenService = new TokenService();

    const savedOtp = await repository.findOtpByEmail(email)
  

    if (!savedOtp || savedOtp.otp_code === null) {
    throw new AppError("code not found", 400)
    }

    if (code !== savedOtp.otp_code) {
      throw new AppError("Invalid code", 400)
    } 

    const user = await repository.findUserByEmail(email);

    if (!user) {
      throw new AppError("Invalid User", 401)
    }

    await repository.clearOtp(email);

    return tokenService.generateToken(user.id)
    



  }

  


  async sendResetOtp(email: string) {
  const repository = new OtpRepository();
  const emailService = new EmailService();

  const isUser = await repository.findUserByEmail(email);

  if (!isUser) {
    throw new AppError("Invalid credentials", 401);
  }

  const generateOtp: string = String(randomInt(100000, 1000000));

  await repository.saveOtp(email, generateOtp);

  await emailService.sendEmail(email, generateOtp);

  }

};


