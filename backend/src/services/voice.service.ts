import { env } from "../config/env";

export type VoiceSpeakResponse = {
  mode: "browser-speech" | "backend-tts";
  text: string;
  audioUrl: string | null;
  realisticSpeechAvailable: boolean;
  fallbackReason?: string;
};

export class VoiceService {
  speak(text: string): VoiceSpeakResponse {
    if (env.ttsProvider !== "none") {
      return {
        mode: "backend-tts",
        text,
        audioUrl: null,
        realisticSpeechAvailable: false,
        fallbackReason: `TTS provider "${env.ttsProvider}" is configured, but audio generation is not implemented yet.`,
      };
    }

    return {
      mode: "browser-speech",
      text,
      audioUrl: null,
      realisticSpeechAvailable: false,
      fallbackReason: "Realistic speech requires backend TTS audio generation. Browser speech is the current fallback.",
    };
  }
}
