import { NextFunction, Request, Response } from "express";
import { ProfileServices } from "../services/profile.service";
import { success } from "zod";
import { Profile } from "../generated/prisma/client";

type profileInfo = Omit<Profile, "id" | "client_id">;

export class ProfileController {
  constructor(private readonly profileService: ProfileServices) {}

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.profileService.getProfile(req.user!.userId);
      return res
        .status(200)
        .json({ success: true, message: "profile found", profile: profile });
    } catch (error) {
      next(error);
    }
  };

  creatOrUpdateProfile = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const profilePicPath = req.file
        ? `uploads/profiles/${req.file.filename}`
        : undefined;
      const profileInfo = await this.profileService.createOrUpdateProfile(
        req.user!.userId,
        req.body,
        profilePicPath,
      );
      return res.status(200).json({
        success: true,
        message: "profile edited",
        profileInfo: profileInfo,
      });
    } catch (error) {
      next(error);
    }
  };


  

  getOtherUserProfile = async (
    req: Request<{ username: string }>,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const profile = await this.profileService.getOtherUserProfile(
        req.params.username,
        req.user!.userId
      );

      return res.status(200).json({
        success: true,
        message: "profile found",
        ...profile,
      });
    } catch (error) {
      next(error);
    }
  };

}
