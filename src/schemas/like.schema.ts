import { z } from "zod";

export const postLikeParamsSchema = z.object({
  postId: z.coerce.number().int().min(1),
});
