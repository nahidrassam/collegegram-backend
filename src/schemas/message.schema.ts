import { z } from "zod";

const optionalText = z.string().trim().max(5000).optional();
const positiveId = z.coerce.number().int().positive();
const replyField = {
  reply_to_id: positiveId.optional(),
};

export const sendMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("TEXT"),
    text: z.string().trim().min(1).max(5000),
    ...replyField,
  }),

  z.object({
    type: z.literal("IMAGE"),
    text: optionalText,
    ...replyField,
  }),

  z.object({
    type: z.literal("POST"),
    post_id: positiveId,
    text: optionalText,
    ...replyField,
  }),

  z.object({
    type: z.literal("STORY_REPLY"),
    story_id: positiveId,
    text: z.string().trim().min(1).max(5000),
    ...replyField,
  }),
]);

export type NewMessage = z.infer<typeof sendMessageSchema>;
