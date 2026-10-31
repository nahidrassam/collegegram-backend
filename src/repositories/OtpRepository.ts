
import { prisma } from "../lib/prisma";


export class OtpRepository {
  
  async findUserByEmail(email: string) {
    return prisma.client.findUnique({
      where: {
        email: email
      },
    })
  }


  async saveOtp(email: string, newCode: string) {
    return prisma.client.update({
      where: { email },
      data: {
        otp_code: newCode,
      },
    });
  }


  async findOtpByEmail(email: string) {
    return prisma.client.findUnique({
      where: {
        email,
      },
      select: {
        otp_code: true
      },

    });
  }

  async clearOtp(email: string) {
    return prisma.client.update({
      where: {email},
      data: {otp_code : null}
    });
  }






}

