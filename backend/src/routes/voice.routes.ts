import { Router } from "express";
import { speak } from "../controllers/voice.controller";

export const voiceRouter = Router();

voiceRouter.post("/speak", speak);
