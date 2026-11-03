import { z } from "zod";

export const signupSchema = z.object({
    email: z.email().max(50, "Email must not exceed 50 characters"),
    username: z
    .string()
    .min(5, "Username must be at least 5 characters")
    .max(50, "Username must not exceed 50 characters").max(50)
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

export const loginSchema = z.object({
  identifier: z.union([
    z.email(),
    z.string().regex(
      /^[a-z][a-z0-9]{4,}$/,
      "Invalid username"
    ),
  ]),
  password: z.string().min(1, "Password is required"),
});
