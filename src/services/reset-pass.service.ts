import { ResetUserRepository } from "../repositories/reset-pass.repository";
import bcrypt from "bcrypt";
import { client } from "../generated/prisma/client";
import { AppError } from "../utils/AppError";

type PublicUser = Omit<client, "password">;

const SALT_ROUNDS = 10;

export class ResetUserServices {
  constructor(private readonly userRepo: ResetUserRepository) {}

  async sendSuccess(email: string): Promise<object> {
    return { message: "otp code was sended" };
  }

  async updatePassword(
    email: string,
    newPass: string,
    otp_code: string,
  ): Promise<object> {
    const user = await this.userRepo.findByEmail(email);

    if (!user || user.otp_code !== otp_code) throw new AppError("the code is not correct", 400);

    const hashPass = await bcrypt.hash(newPass, SALT_ROUNDS);

    await this.userRepo.updatePassword(email, hashPass);

    return { message: "Password successfully updated" };
  }
}
