export interface TargetUser {
  is_private: boolean;
  user_name: string;
  profile: {
    display_name: string;
    profile_pic: string;
    bio: string;
  };
}
