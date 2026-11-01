import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8)
  .max(32)
  .regex(/[A-Z]/)
  .regex(/[a-z]/)
  .regex(/[0-9]/)
  .regex(/[^A-Za-z0-9]/);

export const emailSchema = z.email().max(50).toLowerCase().trim()

export const userSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    otp_code: z.string().regex(/^\d{6}$/),

})
