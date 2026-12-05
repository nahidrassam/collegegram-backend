import { Profile } from "../generated/prisma/client";
import { ProfileRepository } from "../repositories/profile.repository";
import { RegisterRepository } from "../repositories/register.repository";
import { AppError } from "../utils/AppError";
import { PostRepository } from "../repositories/PostRepository";

type profileInfo = Omit<Profile, "id" | "client_id">;

export class ProfileServices {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly userRepository: RegisterRepository,
    private readonly postRepository: PostRepository,
  ) {}

  async getProfile(userId: number) {
    const user = await this.userRepository.findUserById(userId);
    if (!user) throw new AppError("User not found", 404);

    const profile = await this.profileRepository.findProfile(userId);

    const userInfo = {
      id: user.id,
      userName: user.user_name,
      postCount: user._count.posts,
      followerCount: user._count.followers,
      followingCount: user._count.following,
      isPrivate: user.is_private
    };

    if (!profile) {
      const newProfile: profileInfo = {
        link: "",
        profile_pic: null,
        display_name: user.user_name,
        bio: "هنوز بیویی ننوشته‌ای.",
      };

      return { newProfile, ...userInfo };
    }

    const { id, client_id, ...rest } = profile;

    return { rest, ...userInfo };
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

  async getOtherUserProfile(username: string, viewerId: number) {
    if (!username || typeof username !== "string") {
      throw new AppError("Invalid username", 400);
    }

    const targetUser =
      await this.profileRepository.findOtherUserProfile(username);

    if (!targetUser) {
      throw new AppError("User not found", 404);
    }

    const blockedViewer = await this.profileRepository.findBlockRelation(
      targetUser.id,
      viewerId,
    );

    if (blockedViewer) {
      throw new AppError("User not found", 404);
    }

    const blockedUser = await this.profileRepository.findBlockRelation(
      viewerId,
      targetUser.id,
    );

    const follow = await this.profileRepository.findFollowRelation(
      viewerId,
      targetUser.id,
    );

    const canSeePosts =
      !blockedUser && (!targetUser.is_private || follow?.status === "ACCEPTED");

    const closeFriend = await this.profileRepository.findCloseFriendRelation(
      viewerId,
      targetUser.id,
    );

    const isMyCloseFriend = await this.profileRepository.IsMycloseFriend(
      viewerId,
      targetUser.id,
    );
    const canSeeCloseFriends = !!closeFriend && canSeePosts;

    const posts = await this.postRepository.findVisiblePosts(
      targetUser.id,
      canSeePosts,
      canSeeCloseFriends,
    );

    return {
      user: {
        id: targetUser.id,
        user_name: targetUser.user_name,
        isPrivate: targetUser.is_private,
        followStatus: follow?.status ?? null,
        isBlocked: !!blockedUser,
        postsCount: targetUser._count.posts,
        followersCount: targetUser._count.followers,
        followingCount: targetUser._count.following,
        closeFriendStatus: isMyCloseFriend ? true : false,
        profile: targetUser.profile,
      },
      posts,
    };
  }
}
