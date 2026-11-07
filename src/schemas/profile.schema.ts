import z from "zod";

export const profileSchema = z.object({
  bio: z.string().trim().max(160, "bio max 160 Character"),
  display_name: z
    .string()
    .trim()
    .min(1, "display name can not be empty ")
    .max(50, "display name max 50 character"),
  link: z.url().trim().or(z.literal("")),
});
