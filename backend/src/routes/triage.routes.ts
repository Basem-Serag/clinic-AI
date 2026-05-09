import { Router } from "express";
import { submitTriage } from "../controllers/triage.controller";

export const triageRouter = Router();

triageRouter.post("/submit", submitTriage);
