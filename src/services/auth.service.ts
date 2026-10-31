import bcrypt from "bcrypt";
import { createUser, userExists } from "../repositories/auth.repository";
import type { SignupInput } from "../types/auth.types";

async function ensureUserDoesNotExist(signupData: SignupInput) {
    const { emailExists, usernameExists } = await userExists(signupData);

    if (emailExists) {
        throw new Error("Email already exists");
    }

    if (usernameExists) {
        throw new Error("Username already exists");
    }
}

async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

export async function signupUser(signupData: SignupInput) {
    await ensureUserDoesNotExist(signupData);

    const hashed = await hashPassword(signupData.password);

    const newUser = {
        ...signupData,
        password: hashed,
    };

    return await createUser(newUser);
}