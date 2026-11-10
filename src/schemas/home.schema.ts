import { z } from "zod";

// get home feed
export const getHomeFeedSchema = z.object({
  cursor: z.string().optional(),
  limit:z.coerce.number().int().min(1).max(50).default(10),
});