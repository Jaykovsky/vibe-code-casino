import { Router } from "express";
import { requireAuth } from "../../../middleware/session";
import { validateBody } from "../../../middleware/validate";
import { playDiceSchema } from "./dice.schemas";
import { playDice } from "./dice.service";
import { asyncHandler } from "../../../middleware/asyncHandler";

export const diceRouter = Router();

diceRouter.post(
  "/play",
  requireAuth,
  validateBody(playDiceSchema),
  asyncHandler(async (req, res) => {
    const result = await playDice(req.userId!, req.body);
    res.json(result);
  })
);
