import { z } from "zod";

export const signupSchema = z.object({
    email: z.email(),
    username: z
    .string()
    .min(5, "Username must be at least 5 characters")
    .regex(
    /^[a-z][a-z0-9]*$/,
    "Username must start with a lowercase letter and contain only lowercase letters and numbers"
  ), 
    password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32, "Password must not exceed 32 characters")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^a-zA-Z0-9]/, "Must contain at least one special character")
});
