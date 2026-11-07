import { Profile } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";

type profileInfo = Omit<Profile, "id" | "client_id">;

export class ProfileRepository {
  async findProfile(client_id: number): Promise<Profile | null> {
    const userProfile = await prisma.profile.findUnique({
      where: {
        client_id,
      },
    });
    return userProfile;
  }
  async creatProfile(
    client_id: number,
    profileInfo: profileInfo,
    profile_picPath: string | undefined,
  ) {
    const userProfile = await prisma.profile.create({
      data: {
        client_id,
        ...(profile_picPath !== undefined && {
          profile_pic: profile_picPath,
        }),
        display_name: profileInfo.display_name,
        bio: profileInfo.bio,
        link: profileInfo.link,
      },
    });
    return userProfile;
  }
  async updateProfile(
    client_id: number,
    profileInfo: profileInfo,
    profile_picPath: string | undefined,
  ) {
    const userProfile = await prisma.profile.update({
      where: {
        client_id,
      },
      data: {
        ...(profile_picPath !== undefined && {
          profile_pic: profile_picPath,
        }),
        display_name: profileInfo.display_name,
        bio: profileInfo.bio,
        link: profileInfo.link,
      },
    });
    return userProfile;
  }
}
