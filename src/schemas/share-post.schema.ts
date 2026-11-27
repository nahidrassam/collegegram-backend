import { z } from "zod";

export const sharePostSchema = z.object({
  postId: z.coerce.number().int().positive(),
  recipientIds: z
    .array(z.coerce.number().int().positive())
    .min(1, "At least one recipient is required")
    .max(50, "Maximum 50 recipients are allowed")
    .refine(
      (recipientIds) => new Set(recipientIds).size === recipientIds.length,
      "Duplicate recipients are not allowed",
    ),
});

export type SharePostInput = z.infer<typeof sharePostSchema>;
