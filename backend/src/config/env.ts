import "dotenv/config";

const parseOrigins = (value: string | undefined): string[] =>
  value
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

export const env = {
  nodeEnv: process.env["NODE_ENV"] ?? "development",
  port: Number(process.env["PORT"] ?? 3000),
  ttsProvider: process.env["TTS_PROVIDER"] ?? "none",
  frontendOrigins: parseOrigins(
    process.env["FRONTEND_ORIGINS"] ??
      process.env["FRONTEND_ORIGIN"] ??
      "http://localhost:4310,http://127.0.0.1:4310",
  ),
};
