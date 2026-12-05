import { z } from "zod";

// get posts
export const getMyPostsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// create post
export const createPostSchema = z.object({
  caption: z.string().trim().min(1),

  // Optional external link. Empty / missing / null all mean "no link".
  link: z.preprocess(
    (value) =>
      value === undefined || value === null || value === "" ? null : value,
    z.url().trim().max(600).nullable(),
  ),

  hashtags: z.preprocess(
    (value) => {
      if (value === undefined || value === "") return [];
      return Array.isArray(value) ? value : [value];
    },
    z.array(z.string().trim().min(1).max(100)).max(30),
  ),

  isCloseFriends: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  commentsDisabled: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

//read post
export const readPostSchema = z.object({
  postId: z.coerce.number().int().min(1),
});

// update post
export const updatePostSchema = z.object({
  caption: z.string().trim().min(1),

  // Optional external link. Absent = keep, empty string = remove, URL = update.
  link: z
    .union([z.literal(""), z.url().trim().max(600)])
    .transform((value) => (value === "" ? null : value))
    .optional(),

  hashtags: z.preprocess(
    (value) => {
      if (value === undefined || value === "") return [];
      return Array.isArray(value) ? value : [value];
    },
    z.array(z.string().trim().min(1).max(100)).max(30),
  ),

  isCloseFriends: z
    .enum(["true", "false"])
    .transform((value) => value === "true"),

  commentsDisabled: z
    .enum(["true", "false"])
    .transform((value) => value === "true"),
});
