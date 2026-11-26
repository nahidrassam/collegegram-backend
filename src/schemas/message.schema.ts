import { z } from "zod";

const optionalText = z.string().trim().max(5000).optional();
const positiveId = z.coerce.number().int().positive();

export const sendMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("TEXT"),
    text: z.string().trim().min(1).max(5000),
  }),

  z.object({
    type: z.literal("IMAGE"),
    text: optionalText,
  }),

  z.object({
    type: z.literal("POST"),
    post_id: positiveId,
    text: optionalText,
  }),

  z.object({
    type: z.literal("STORY_REPLY"),
    story_id: positiveId,
    text: z.string().trim().min(1).max(5000),
  }),
]);

export type NewMessage = z.infer<typeof sendMessageSchema>;
