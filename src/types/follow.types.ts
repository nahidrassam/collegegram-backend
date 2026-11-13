import { FollowStatus } from "../generated/prisma/client";

export interface UserProfileInfo {
  display_name: string | null;
  profile_pic: string | null;
  bio: string | null;
}
export interface UserBasic {
  id: number;
  user_name: string;
  is_private: boolean;
}
export interface UserPublicProfile extends UserBasic {
  profile: UserProfileInfo | null;
  followersCount: number;
  followingCount: number;
}

export interface FollowResult {
  user_name: string;
  is_private: boolean;
  status: FollowStatus;
}

export interface RelationshipUsers {
  iFollowThem: FollowStatus | null;
  theyFollowMe: FollowStatus | null;
}

export interface Message {
  message: string;
  statusCode: number;
}
