export interface TargetUser {
  id: number;
  is_private: boolean;
  user_name: string;
  profile: {
    display_name: string;
    profile_pic: string;
    bio: string;
  };
  followers: string[];
  following: string[];
}

export interface RelationShipUsers {
    iFollowThem: string | null;
    theyFollowMe: string | null
}
