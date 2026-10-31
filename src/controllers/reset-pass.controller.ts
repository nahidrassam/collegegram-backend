import { NextFunction, Request, Response } from "express";
import { ResetUserServices } from "../services/reset-pass.service";
import {
  emailSchema,
  userSchema,
} from "../schemas/reset-pass-schema";
import { z } from "zod";

export class ResetUserController {
  constructor(private readonly userService: ResetUserServices) {}

  checkEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {email}  = z.object({email : emailSchema }).parse(req.body);
      res.json(await this.userService.sendSuccess(email));
    } catch (err) {
      next(err);
    }
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { otp_code, password, email } = userSchema.parse(req.body);
      res.json(
        await this.userService.updatePassword(email, password, otp_code),
      );
    } catch (err) {
        next(err)
    }
  };
}
