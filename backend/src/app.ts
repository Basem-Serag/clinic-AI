import cors from "cors";
import type { CorsOptions } from "cors";
import express from "express";
import { env } from "./config/env";
import { chatRouter } from "./routes/chat.routes";
import { triageRouter } from "./routes/triage.routes";
import { voiceRouter } from "./routes/voice.routes";

const app = express();

const isAllowedDevelopmentOrigin = (origin: string): boolean => {
  if (env.nodeEnv === "production") {
    return false;
  }

  try {
    const url = new URL(origin);
    return ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch {
    return false;
  }
};

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || env.frontendOrigins.includes(origin) || isAllowedDevelopmentOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked origin: ${origin}`));
  },
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/chat", chatRouter);
app.use("/api/triage", triageRouter);
app.use("/api/voice", voiceRouter);

export { app };
