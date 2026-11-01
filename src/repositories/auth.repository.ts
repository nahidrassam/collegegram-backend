import { prisma } from "../lib/prisma";
import type { SignupInput } from "../types/auth.types";

export async function userExists(signupData: SignupInput) {
  const [emailExists, usernameExists] = await Promise.all([
    prisma.client.findUnique({
      where: { email: signupData.email },
    }),
    prisma.client.findUnique({
      where: { user_name: signupData.username },
    }),
  ]);

  return {
    emailExists: !!emailExists,
    usernameExists: !!usernameExists,
  };
}

export async function createUser(signupData: SignupInput) {
  const user = await prisma.client.create({
      data: {
    email: signupData.email,
    user_name: signupData.username,
    password: signupData.password,
  }

  }
  )
  return user;
}

export async function findUser(identifier: string) {
  return prisma.client.findFirst({
    where: { OR: [{ email: identifier }, { user_name: identifier }] },
    omit: { password: false },
  });
}