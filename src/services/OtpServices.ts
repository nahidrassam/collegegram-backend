
import { OtpRepository } from "../repositories/OtpRepository";
import { randomInt } from "crypto";
import { EmailService } from "./EmailService";
import { TokenService } from "./TokenService";


export class OtpService {
  async sendOtp(email: string) {

    const repository = new OtpRepository();
    const emailService = new EmailService();
    


    const isUser = await repository.findUserByEmail(email);

    if (!isUser) {
      throw new Error("Invalid credentials");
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
    throw new Error("code not found")
    }

    if (code !== savedOtp.otp_code) {
      throw new Error ("Invalid code")
    } 

    const user = await repository.findUserByEmail(email);

    if (!user) {
      throw new Error("Invalid User")
    }

    await repository.clearOtp(email);

    return tokenService.generateToken(user.id)
    



  }

};


