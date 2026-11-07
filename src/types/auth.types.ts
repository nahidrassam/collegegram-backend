export type User = {
  email: string;
  username: string;
  password: string;
};

export type SignupInput = {
  email: string;
  username: string;
  password: string;
};

export type LoginInput = {
  identifier: string; // Email or username
  password: string;
};

export type RegisteredUser = {
  userId: number;
};
