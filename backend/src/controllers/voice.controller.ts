import { Request, Response } from "express";
import { voiceSpeakSchema } from "../schemas/voice.schema";
import { VoiceService } from "../services/voice.service";

const voice = new VoiceService();

export function speak(req: Request, res: Response): void {
  const parsed = voiceSpeakSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid voice request", details: parsed.error.flatten() });
    return;
  }

  res.json(voice.speak(parsed.data.text));
}
