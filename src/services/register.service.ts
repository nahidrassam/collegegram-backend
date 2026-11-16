
import { RegisterRepository } from "../repositories/register.repository";
import bcrypt from "bcrypt";
import { client } from "../generated/prisma/client";
import { AppError } from "../utils/AppError";
import { randomInt } from "crypto";
import type { LoginInput, SignupInput } from "../types/auth.types";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

const SALT_ROUNDS = 10;

export class RegisterServices {
  constructor(private readonly userRepo: RegisterRepository) {}

  //SIGNUP
  private async ensureUserDoesNotExist(signupData: SignupInput) {
    if (await this.userRepo.userExists(signupData)) {
      throw new AppError("Email or username already exists", 409);
    }
  }

  private async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }

  async signupUser(signupData: SignupInput) {
    await this.ensureUserDoesNotExist(signupData);

    const hashedPassword = await this.hashPassword(signupData.password);

    const newUser = {
      ...signupData,
      password: hashedPassword,
    };

    return await this.userRepo.createUser(newUser);
  }

  //LOGIN
  async comparePassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  private generateToken(userId: number, is_verify: boolean = false): string {
    const secret = process.env.JWT_SECRET;
    console.log("secret", secret);

    if (!secret) {
      throw new Error("JWT_SECRET is not defined");
    }

    return jwt.sign({ userId }, secret, { expiresIn: "24h" });
  }

  async loginUser(loginData: LoginInput) {
    const user = await this.userRepo.findUser(loginData.identifier);
    if (!user) {
      throw new AppError("Invalid username/email or password", 401);
    }

    const isPasswordValid = await this.comparePassword(
      loginData.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new AppError("Invalid username/email or password", 401);
    }

    const token = this.generateToken(user.id);
    console.log("token ", token);

    return token;
  }

  //OTP SENDING
  private async sendEmail(email: string, otpCode: string) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
    });

    await transporter.sendMail({
      from: "noreply@collegegram.local",
      to: email,
      subject: "Your Collegegram OTP Code",
      text: `Your verification code is: ${otpCode}`,
      html: `
        <h2>Collegegram Verification</h2>
        <p>Your verification code is:</p>
        <h1>${otpCode}</h1>
      `,
    });
  }

  async sendOtp(email: string) {
    const isUser = await this.userRepo.findUserByEmail(email);

    if (!isUser) {
      throw new AppError("Invalid credentials", 401);
    }

    const generateOtp: string = String(randomInt(100000, 1000000));

    await this.userRepo.saveOtp(email, generateOtp);
    await this.sendEmail(email, generateOtp);
    return generateOtp;
  }

  async verifyOtp(email: string, code: string) {
    const savedOtp = await this.userRepo.findOtpByEmail(email);

    if (!savedOtp || savedOtp.otp_code === null) {
      throw new AppError("code not found", 400);
    }

    if (code !== savedOtp.otp_code) {
      throw new AppError("Invalid code", 400);
    }

    const user = await this.userRepo.findUserByEmail(email);

    if (!user) {
      throw new AppError("Invalid User", 401);
    }
    await this.userRepo.verify_status(email);
    await this.userRepo.clearOtp(email);

    return this.generateToken(user.id);
  }

  async sendResetOtp(email: string) {
    const isUser = await this.userRepo.findUserByEmail(email);

    if (!isUser) {
      throw new AppError("Invalid credentials", 401);
    }

    const generateOtp: string = String(randomInt(100000, 1000000));

    await this.userRepo.saveOtp(email, generateOtp);

    await this.sendEmail(email, generateOtp);
  }

  //RESET PASS
  async sendSuccess(email: string): Promise<object> {
    try {
      await this.sendResetOtp(email);
    } catch (err) {
      console.log(err);
    }
    return { statusCode: 200, message: "OTP code sent" };
  }

  async updatePassword(
    email: string,
    newPass: string,
    otp_code: string,
  ): Promise<object> {
    const user = await this.userRepo.findByEmail(email);

    if (!user || user.otp_code !== otp_code)
      throw new AppError("the code is not correct", 400);

    const hashPass = await bcrypt.hash(newPass, SALT_ROUNDS);

    await this.userRepo.updatePassword(email, hashPass);

    return { statusCode: 200, message: "Password successfully updated" };
  }
}
