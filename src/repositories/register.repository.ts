import { client } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import type { SignupInput } from "../types/auth.types";

export class RegisterRepository {
  //CREATE USER
  async userExists(signupInput: SignupInput) {
    const userExists = await prisma.client.findFirst({
      where: {
        OR: [{ user_name: signupInput.username }, { email: signupInput.email }],
      },
    });

    return userExists;
  }

  async createUser(signupData: SignupInput) {
    const user = await prisma.client.create({
      data: {
        email: signupData.email,
        user_name: signupData.username,
        password: signupData.password,
      },
    });
    return user;
  }

  async findUser(identifier: string) {
    return prisma.client.findFirst({
      where: { OR: [{ email: identifier }, { user_name: identifier }] },
    });
  }

  async findUserByEmail(email: string) {
    return prisma.client.findUnique({
      where: {
        email: email,
      },
    });
  }

  async findUserById(id: number) {
    return prisma.client.findUnique({ where: { id: id }, select: {
        id: true,
        user_name: true,
        is_private: true,
        profile: true,
        _count: {
          select: {
            followers: {
              where: {
                status: "ACCEPTED",
              },
            },
            following: {
              where: {
                status: "ACCEPTED",
              },
            },
            posts: true,
          },
        },
      }, });
  }
  //OTP SENDING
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
        otp_code: true,
      },
    });
  }

  async clearOtp(email: string) {
    return prisma.client.update({
      where: { email },
      data: { otp_code: null },
    });
  }

  async verify_status(email: string) {
    return prisma.client.update({
      where: { email },
      data: { is_verify: true },
    });
  }

  //RESET PASS
  findByEmail(email: string): Promise<Omit<client, "password"> | null> {
    return prisma.client.findUnique({ where: { email } });
  }

  updatePassword(
    email: string,
    newPass: string,
  ): Promise<Omit<client, "password">> {
    return prisma.client.update({
      where: { email },
      data: { password: newPass },
    });
  }
}
