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

  async findOtherUserProfile(userName: string) {
    const user = await prisma.client.findUnique({
      where: {
        user_name: userName,
      },
      select: {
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
      },
    });

    return user;
  }

  async findBlockRelation(blockerId: number, blockedId: number) {
    const block = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId,
          blockedId,
        },
      },
    });

    return block;
  }

  async findFollowRelation(viewerId: number, userId: number) {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: viewerId,
          followingId: userId,
        },
      },
      select: {
        status: true,
      },
    });

    return follow;
  }

  async findCloseFriendRelation(viewerId: number, userId: number) {
    const closeFriend = await prisma.closeFriend.findUnique({
      where: {
        ownerId_friendId: {
          ownerId: userId,
          friendId: viewerId,
        },
      },
    });

    return closeFriend;
  }
  async IsMycloseFriend(viewerId: number, userId: number) {
    const closeFriend = await prisma.closeFriend.findUnique({
      where: {
        ownerId_friendId: {
          ownerId: viewerId,
          friendId: userId,
        },
      },
    });

    return closeFriend;
  }
}
