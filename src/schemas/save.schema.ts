import { z } from "zod";

export const postSaveParamsSchema = z.object({
  postId: z.coerce.number().int().min(1),
});

export const listSavedPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
