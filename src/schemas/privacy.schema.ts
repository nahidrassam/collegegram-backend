import { z } from "zod";

export const privacySchema = z.object({
  is_private: z.boolean(),
});