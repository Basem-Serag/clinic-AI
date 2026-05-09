import { z } from "zod";

export const chatMessageSchema = z.object({
  sessionId: z.string().min(1).optional(),
  message: z.string().optional(),
  selectedOptionId: z.string().optional(),
  currentStep: z.string().nullable().optional(),
  answers: z.record(z.string(), z.unknown()).optional(),
});
