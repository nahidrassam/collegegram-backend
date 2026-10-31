import { z } from "zod";

export const sendOtpSchema = z.object({
  email: z.email().max(50).toLowerCase().trim(),
});

export const verifyOtpSchema = z.object({
  email: z.email().max(50).toLowerCase().trim(),
  code: z.string().regex(/^\d{6}$/),
});

export const sendResetOtpSchema = z.object({
  email: z.email().max(50).toLowerCase().trim(),
});