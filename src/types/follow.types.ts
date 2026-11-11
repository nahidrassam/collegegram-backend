import { Follow, FollowStatus } from "../generated/prisma/client";

export interface TargetUser {
  is_private: boolean;
  user_name: string;
  status: FollowStatus;
  profile: {
    display_name: string | null;
    profile_pic: string | null;
    bio: string | null;
  } | null ;
  followers: Follow[] | null;
  following: Follow[] | null;
}

export interface RelationShipUsers {
    iFollowThem: string | null;
    theyFollowMe: string | null
}

export interface Message {
    message: string;
    statusCode: number;
}
