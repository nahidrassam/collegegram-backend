import { z } from "zod";

// create story (multipart/form-data)
export const createStorySchema = z.object({
  type: z.enum(["IMAGE", "VIDEO", "TEXT"]),

  text: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === "" ? undefined : value)),

  isCloseFriends: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

// story id path param
export const storyIdSchema = z.object({
  storyId: z.coerce.number().int().min(1),
});

// user id path param (for a user's stories)
export const storyUserIdParamSchema = z.object({
  userId: z.coerce.number().int().min(1),
});
