import { Router } from "express";
import { GAME_CATALOG } from "./catalog";
import { diceRouter } from "./dice/dice.routes";
import { slotsRouter } from "./slots/slots.routes";
import { blackjackRouter } from "./blackjack/blackjack.routes";

export const gamesRouter = Router();

gamesRouter.get("/", (_req, res) => {
  res.json({ games: GAME_CATALOG.filter((g) => g.enabled) });
});

gamesRouter.use("/dice", diceRouter);
gamesRouter.use("/slots", slotsRouter);
gamesRouter.use("/blackjack", blackjackRouter);
