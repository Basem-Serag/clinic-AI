import { z } from "zod";

export const voiceSpeakSchema = z.object({
  text: z.string().min(1).max(2000),
});
