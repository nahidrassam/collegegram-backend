import { prisma } from "../lib/prisma";
import { SignupInput } from "../types/auth.types";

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
    data: signupData,
  }
  )
  return user;
}

export async function findUser(identifier: string) {
    return prisma.user.findFirst({
        where: {
            OR: [
                { email: identifier },
                { username: identifier }
            ]
        }
    });
}