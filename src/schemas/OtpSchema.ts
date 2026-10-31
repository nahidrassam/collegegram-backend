import { z } from "zod";

export const sendOtpSchema = z.object({
  email: z.email(),
});

export const verifyOtpSchema = z.object({
  email: z.email(),
  code: z.string().regex(/^\d{6}$/),
});

export const sendResetOtpSchema = z.object({
  email: z.email(),
});