import { Router } from "express";
import { requireAuth } from "../../../middleware/session";
import { validateBody } from "../../../middleware/validate";
import { playSlotsSchema } from "./slots.schemas";
import { playSlots } from "./slots.service";
import { asyncHandler } from "../../../middleware/asyncHandler";

export const slotsRouter = Router();

slotsRouter.post(
  "/play",
  requireAuth,
  validateBody(playSlotsSchema),
  asyncHandler(async (req, res) => {
    const result = await playSlots(req.userId!, req.body);
    res.json(result);
  })
);
