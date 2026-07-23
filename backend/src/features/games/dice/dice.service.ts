import { prisma } from "../../../lib/prisma";
import { getGameOrThrow } from "../catalog";
import { assertValidBet, settleInstantRound } from "../engine/betting";
import {
  createFairStream,
  generateNonce,
  generateServerSeed,
  normalizeClientSeed,
} from "../../../shared/fairness";
import type { PlayDiceInput } from "./dice.schemas";

const PAYOUT_MULTIPLIER = 5;

export async function playDice(userId: string, input: PlayDiceInput) {
  const game = getGameOrThrow("DICE");
  const betAmount = assertValidBet(game, input.betAmount);

  const { serverSeed, serverSeedHash } = generateServerSeed();
  const clientSeed = normalizeClientSeed(input.clientSeed);
  const nonce = generateNonce();
  const stream = createFairStream({ serverSeed, serverSeedHash, clientSeed, nonce });

  const diceResult = stream.nextInt(6) + 1;
  const won = diceResult === input.targetNumber;
  const payout = won ? betAmount * PAYOUT_MULTIPLIER : 0;

  const settlement = await prisma.$transaction((tx) =>
    settleInstantRound(tx, {
      userId,
      game: "DICE",
      betAmount,
      payout,
      result: won ? "WIN" : "LOSE",
      detail: { targetNumber: input.targetNumber, diceResult },
      fairness: { serverSeed, serverSeedHash, clientSeed, nonce },
    })
  );

  return {
    roundId: settlement.roundId,
    targetNumber: input.targetNumber,
    diceResult,
    result: won ? ("WIN" as const) : ("LOSE" as const),
    payout,
    profitLoss: settlement.profitLoss,
    balance: settlement.newBalance,
    fairness: { serverSeed, serverSeedHash, clientSeed, nonce },
  };
}
