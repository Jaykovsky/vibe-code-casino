import { prisma } from "../../../lib/prisma";
import { getGameOrThrow } from "../catalog";
import { assertValidBet, settleInstantRound } from "../engine/betting";
import {
  createFairStream,
  generateNonce,
  generateServerSeed,
  normalizeClientSeed,
} from "../../../shared/fairness";
import type { PlaySlotsInput } from "./slots.schemas";

const SYMBOLS = ["🍒", "🍋", "⭐", "🔔", "💎"] as const;
const REELS = 3;
const JACKPOT_SYMBOL = "💎";

const PAY_TABLE = {
  jackpot: 25,
  threeEqual: 10,
  twoEqual: 2,
};

function spinReels(stream: ReturnType<typeof createFairStream>): string[] {
  const result: string[] = [];
  for (let i = 0; i < REELS; i++) {
    result.push(SYMBOLS[stream.nextInt(SYMBOLS.length)]);
  }
  return result;
}

function evaluate(reels: string[]): { outcome: "JACKPOT" | "THREE_EQUAL" | "TWO_EQUAL" | "LOSE"; multiplier: number } {
  const [a, b, c] = reels;
  if (a === b && b === c) {
    if (a === JACKPOT_SYMBOL) return { outcome: "JACKPOT", multiplier: PAY_TABLE.jackpot };
    return { outcome: "THREE_EQUAL", multiplier: PAY_TABLE.threeEqual };
  }
  if (a === b || b === c || a === c) return { outcome: "TWO_EQUAL", multiplier: PAY_TABLE.twoEqual };
  return { outcome: "LOSE", multiplier: 0 };
}

export async function playSlots(userId: string, input: PlaySlotsInput) {
  const game = getGameOrThrow("SLOTS");
  const betAmount = assertValidBet(game, input.betAmount);

  const { serverSeed, serverSeedHash } = generateServerSeed();
  const clientSeed = normalizeClientSeed(input.clientSeed);
  const nonce = generateNonce();
  const stream = createFairStream({ serverSeed, serverSeedHash, clientSeed, nonce });

  const reelResult = spinReels(stream);
  const { outcome, multiplier } = evaluate(reelResult);
  const payout = Math.round(betAmount * multiplier * 100) / 100;
  const won = multiplier > 0;

  const settlement = await prisma.$transaction((tx) =>
    settleInstantRound(tx, {
      userId,
      game: "SLOTS",
      betAmount,
      payout,
      result: won ? "WIN" : "LOSE",
      detail: { reelResult, outcome },
      fairness: { serverSeed, serverSeedHash, clientSeed, nonce },
    })
  );

  return {
    roundId: settlement.roundId,
    reelResult,
    outcome,
    result: won ? ("WIN" as const) : ("LOSE" as const),
    payout,
    profitLoss: settlement.profitLoss,
    balance: settlement.newBalance,
    fairness: { serverSeed, serverSeedHash, clientSeed, nonce },
  };
}
