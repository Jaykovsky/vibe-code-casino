import { Router } from "express";
import { requireAuth } from "../../middleware/session";
import { asyncHandler } from "../../middleware/asyncHandler";
import { historyQuerySchema } from "./wallet.schemas";
import { getMe, getRechargeStatus, recharge, getHistory } from "./wallet.service";

export const walletRouter = Router();

walletRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getMe(req.userId!));
  })
);

walletRouter.get(
  "/recharge-status",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getRechargeStatus(req.userId!));
  })
);

walletRouter.post(
  "/recharge",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await recharge(req.userId!));
  })
);

walletRouter.get(
  "/history",
  requireAuth,
  asyncHandler(async (req, res) => {
    const query = historyQuerySchema.parse(req.query);
    res.json(await getHistory(req.userId!, query));
  })
);
