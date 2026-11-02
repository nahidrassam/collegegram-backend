import { prisma } from "../lib/prisma";
import type { SignupInput } from "../types/auth.types";

export async function userExists(signupInput: SignupInput) {
  const userExists = await prisma.client.findFirst({
    where: {
      OR: [
        { user_name: signupInput.username },
        { email: signupInput.email },
      ],
    },
  });

  return userExists;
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
    where: { OR: 
      [
        { email: identifier }, { user_name: identifier }
      ] },
  });
}