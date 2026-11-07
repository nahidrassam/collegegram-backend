import { Profile } from "../generated/prisma/client";
import { ProfileRepository } from "../repositories/profile.repository";
import { RegisterRepository } from "../repositories/register.repository";
import { AppError } from "../utils/AppError";

type profileInfo = Omit<Profile, "id" | "client_id">;

export class ProfileServices {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly userRepository: RegisterRepository,
  ) {}

  async getProfile(userId: number) {
    const user = await this.userRepository.findUserById(userId);
    if (!user) throw new AppError("User not found", 404);

    const profile = await this.profileRepository.findProfile(userId);
    if (!profile) {
      const newProfile: profileInfo = {
        link: "",
        profile_pic: null,
        display_name: "نام نمایشی",
        bio: "هنوز بیویی ننوشته‌ای.",
      };
      const userName = user.user_name;
      return { newProfile, userName };
    }
    const { id, client_id, ...rest } = profile;
    const userName = user.user_name;
    return { rest, userName };
  }

  async createOrUpdateProfile(
    userId: number,
    profileinfo: profileInfo,
    profile_picPath: string | undefined,
  ) {
    const user = await this.userRepository.findUserById(userId);
    if (!user) throw new AppError("User not found", 404);
    const profile = await this.profileRepository.findProfile(userId);
    try {
      if (!profile) {
        const newProfile = await this.profileRepository.creatProfile(
          userId,
          profileinfo,
          profile_picPath,
        );

        const { id, client_id, ...rest } = newProfile;
        return rest;
      } else {
        const profile_pic = profile_picPath
          ? profile_picPath
          : profile.profile_pic || "";

        const newProfile = await this.profileRepository.updateProfile(
          userId,
          profileinfo,
          profile_picPath,
        );
        const { id, client_id, ...rest } = newProfile;
        const userName = user.user_name;
        return { rest, userName };
      }
    } catch {
      throw new AppError("Something went wronge", 500);
    }
  }
}
