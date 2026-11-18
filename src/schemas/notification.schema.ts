import z from "zod";

export const notificationIdParamSchema = z.object({
  notificationId: z.coerce.number().int().positive().max(2147483647),
});
