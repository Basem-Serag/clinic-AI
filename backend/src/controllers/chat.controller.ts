import { Request, Response } from "express";
import { chatMessageSchema } from "../schemas/chat.schema";
import { MockAiAgentService } from "../services/mock-ai-agent.service";

const aiAgent = new MockAiAgentService();

export function postChatMessage(req: Request, res: Response): void {
  const parsed = chatMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid chat message request", details: parsed.error.flatten() });
    return;
  }

  res.json(aiAgent.handleMessage(parsed.data));
}
