import { Router } from "express";
import { requireAuth } from "../../../middleware/session";
import { validateBody } from "../../../middleware/validate";
import { startHandSchema, handIdSchema } from "./blackjack.schemas";
import { startHand, hit, stand, doubleDown } from "./blackjack.service";
import { asyncHandler } from "../../../middleware/asyncHandler";

export const blackjackRouter = Router();

blackjackRouter.post(
  "/start",
  requireAuth,
  validateBody(startHandSchema),
  asyncHandler(async (req, res) => {
    const result = await startHand(req.userId!, req.body);
    res.json(result);
  })
);

blackjackRouter.post(
  "/hit",
  requireAuth,
  validateBody(handIdSchema),
  asyncHandler(async (req, res) => {
    const result = await hit(req.userId!, req.body.handId);
    res.json(result);
  })
);

blackjackRouter.post(
  "/stand",
  requireAuth,
  validateBody(handIdSchema),
  asyncHandler(async (req, res) => {
    const result = await stand(req.userId!, req.body.handId);
    res.json(result);
  })
);

blackjackRouter.post(
  "/double",
  requireAuth,
  validateBody(handIdSchema),
  asyncHandler(async (req, res) => {
    const result = await doubleDown(req.userId!, req.body.handId);
    res.json(result);
  })
);
