import { Router } from "express";
import { postChatMessage } from "../controllers/chat.controller";

export const chatRouter = Router();

chatRouter.post("/message", postChatMessage);
