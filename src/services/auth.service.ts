import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import { createUser, userExists, findUser } from "../repositories/auth.repository";
import type { LoginInput, SignupInput } from "../types/auth.types";

// Signup
async function ensureUserDoesNotExist(signupData: SignupInput) {
    if(await userExists(signupData)){
        throw new Error("User already exists");
    };
};

async function hashPassword(password: string) {
    return bcrypt.hash(password, 10);
}

export async function signupUser(signupData: SignupInput) {
    await ensureUserDoesNotExist(signupData);

    const hashedPassword = await hashPassword(signupData.password);

    const newUser = {
        ...signupData,
        password: hashedPassword,
    };

    return await createUser(newUser);
}

// login
export async function comparePassword(
    password: string,
    hashedPassword: string
): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}


export function generateToken(userId: number): string {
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
    console.log("user not found")
    throw new Error("Invalid credentials");
}

const isPasswordValid = await comparePassword(
    loginData.password,
    user.password
);

if (!isPasswordValid) {
    console.log("password validation issue");
    throw new Error("Invalid credentials");
}

const token = generateToken(user.id);

return token;
}