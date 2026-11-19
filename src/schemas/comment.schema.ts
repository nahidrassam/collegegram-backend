import { z } from "zod";

export const commentPostParamsSchema = z.object({
  postId: z.coerce.number().int().min(1),
});

export const commentIdParamsSchema = z.object({
  commentId: z.coerce.number().int().min(1),
});

export const listCommentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createCommentBodySchema = z.object({
  content: z.string().trim().min(1).max(2000),
});
