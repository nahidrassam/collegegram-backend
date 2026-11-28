
import { z } from "zod";

export const getExplorePostsSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  search: z.string().trim().max(100).optional(),
  filter: z.enum(["all", "people", "hashtags"]).default("all"),
});

export const getHashtagPostsSchema = z.object({
  params: z.object({
    hashtagId: z.coerce.number().int().positive(),
  }),
  query: z.object({
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(9),
  }),
});

export const saveSearchHistorySchema = z.object({
  query: z.string().trim().min(1).max(100),
  type: z.enum(["ALL", "PEOPLE", "HASHTAGS"]),
});

export const recentProfileVisitUserSchema = z.object({
  userId: z.coerce.number().int().positive(),
});
