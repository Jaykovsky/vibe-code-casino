import { Prisma, GameCode, RoundResult } from "@prisma/client";
import { HttpError } from "../../../shared/httpError";
import { toMoney, decimalToNumber } from "../../../shared/money";
import { getGameOrThrow } from "../catalog";
import type { FairnessSeed } from "../../../shared/fairness";
import type { prisma, PrismaTransactionClient } from "../../../lib/prisma";

type Tx = PrismaTransactionClient | typeof prisma;

export function assertValidBet(game: ReturnType<typeof getGameOrThrow>, betAmount: unknown): number {
  const amount = Number(betAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw HttpError.badRequest("Monto de apuesta inválido.");
  }
  if (amount < game.minBet) {
    throw HttpError.badRequest(`La apuesta mínima en ${game.name} es ${game.minBet}.`);
  }
  if (amount > game.maxBet) {
    throw HttpError.badRequest(`La apuesta máxima en ${game.name} es ${game.maxBet}.`);
  }
  return Math.round(amount * 100) / 100;
}

/**
 * Atomically debits `amount` from the user's balance, guarded by a
 * conditional `updateMany` so concurrent requests can never push the
 * balance negative (no explicit row lock needed - Postgres resolves the
 * `WHERE balance >= amount` race at the storage layer).
 */
export async function debitBalance(tx: Tx, userId: string, amount: number) {
  const result = await tx.user.updateMany({
    where: { id: userId, balance: { gte: amount } },
    data: { balance: { decrement: amount } },
  });
  if (result.count === 0) {
    throw HttpError.badRequest("Saldo insuficiente.");
  }
  const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
  const newBalance = decimalToNumber(user.balance);
  return { previousBalance: newBalance + amount, newBalance };
}

export async function creditBalance(tx: Tx, userId: string, amount: number) {
  const user = await tx.user.update({
    where: { id: userId },
    data: { balance: { increment: amount } },
  });
  const newBalance = decimalToNumber(user.balance);
  return { previousBalance: newBalance - amount, newBalance };
}

interface RecordRoundParams {
  userId: string;
  game: GameCode;
  betAmount: number;
  payout: number;
  result: RoundResult;
  detail: Prisma.InputJsonValue;
  fairness: FairnessSeed;
}

/** Records the settled round + its ledger lines. Balance must already reflect bet+payout. */
async function recordRound(tx: Tx, p: RecordRoundParams) {
  const profitLoss = toMoney(p.payout - p.betAmount);
  const round = await tx.gameRound.create({
    data: {
      userId: p.userId,
      game: p.game,
      betAmount: toMoney(p.betAmount),
      payout: toMoney(p.payout),
      profitLoss,
      result: p.result,
      detail: p.detail,
      serverSeedHash: p.fairness.serverSeedHash,
      serverSeed: p.fairness.serverSeed,
      clientSeed: p.fairness.clientSeed,
      nonce: p.fairness.nonce,
    },
  });
  return round;
}

/**
 * One-shot round (dice / slots): stake and payout are known at the same
 * time, so we settle the balance and the ledger in a single DB transaction.
 */
export async function settleInstantRound(
  tx: Tx,
  params: RecordRoundParams
): Promise<{ newBalance: number; roundId: string; profitLoss: number }> {
  const delta = params.payout - params.betAmount;

  const guarded = await tx.user.updateMany({
    where: { id: params.userId, balance: { gte: params.betAmount } },
    data: { balance: { increment: delta } },
  });
  if (guarded.count === 0) {
    throw HttpError.badRequest("Saldo insuficiente.");
  }
  const user = await tx.user.findUniqueOrThrow({ where: { id: params.userId } });
  const newBalance = decimalToNumber(user.balance);
  const previousBalance = newBalance - delta;

  const round = await recordRound(tx, params);

  await tx.transaction.create({
    data: {
      userId: params.userId,
      type: "GAME_BET",
      amount: toMoney(-params.betAmount),
      previousBalance: toMoney(previousBalance),
      newBalance: toMoney(previousBalance - params.betAmount),
      description: `Apuesta en ${params.game}`,
      roundId: round.id,
    },
  });
  await tx.transaction.create({
    data: {
      userId: params.userId,
      type: "GAME_PAYOUT",
      amount: toMoney(params.payout),
      previousBalance: toMoney(previousBalance - params.betAmount),
      newBalance: toMoney(newBalance),
      description: `Pago en ${params.game}`,
      roundId: round.id,
    },
  });

  return { newBalance, roundId: round.id, profitLoss: decimalToNumber(round.profitLoss) };
}

/** Blackjack settlement: bet was already debited when the hand started, so we only credit the payout. */
export async function settleDeferredRound(
  tx: Tx,
  params: RecordRoundParams
): Promise<{ newBalance: number; roundId: string; profitLoss: number }> {
  const { newBalance } = await creditBalance(tx, params.userId, params.payout);
  const round = await recordRound(tx, params);

  await tx.transaction.create({
    data: {
      userId: params.userId,
      type: "GAME_PAYOUT",
      amount: toMoney(params.payout),
      previousBalance: toMoney(newBalance - params.payout),
      newBalance: toMoney(newBalance),
      description: `Pago en ${params.game}`,
      roundId: round.id,
    },
  });

  return { newBalance, roundId: round.id, profitLoss: decimalToNumber(round.profitLoss) };
}
