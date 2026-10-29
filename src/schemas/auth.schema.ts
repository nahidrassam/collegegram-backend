
import { z } from "zod";

export const signupSchema = z.object({
    email: z.email(),
    username: z
    .string()
    .min(5, "Username must be at least 5 characters")
    .regex(
    /^[a-z][a-z0-9]*$/,
    "Username must start with a lowercase letter and contain only lowercase letters and numbers"
  )
});
