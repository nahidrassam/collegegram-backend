import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import { createUser, userExists, findUser } from "../repositories/auth.repository";
import type { LoginInput, SignupInput } from "../types/auth.types";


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

export async function comparePassword(
    password: string,
    hashedPassword: string
): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}
export function generateToken(userId: string): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }

    return jwt.sign(
        { userId },
        secret,
        { expiresIn: "24h" }
    );
}

export async function loginUser(loginData: LoginInput) {
    const user = await findUser(loginData.identifier);

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const isPasswordValid = await comparePassword(
        loginData.password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid credentials");
    }

    const token = generateToken(user.id);

    return token;
}