import { prisma } from "../../lib/prisma";
import { env } from "../../lib/env";
import { HttpError } from "../../shared/httpError";
import { decimalToNumber, toMoney } from "../../shared/money";
import type { HistoryQuery } from "./wallet.schemas";

const COOLDOWN_MS = env.RECHARGE_COOLDOWN_HOURS * 3600 * 1000;

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw HttpError.notFound("Usuario no encontrado.");
  return {
    userId: user.id,
    username: user.username,
    balance: decimalToNumber(user.balance),
  };
}

export async function getRechargeStatus(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw HttpError.notFound("Usuario no encontrado.");

  let msRemaining = 0;
  if (user.lastRechargeAt) {
    const nextAvailable = user.lastRechargeAt.getTime() + COOLDOWN_MS;
    msRemaining = Math.max(0, nextAvailable - Date.now());
  }

  return {
    balance: decimalToNumber(user.balance),
    canRecharge: msRemaining === 0,
    msRemaining,
    rechargeAmount: env.DAILY_RECHARGE_AMOUNT,
  };
}

export async function recharge(userId: string) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) throw HttpError.notFound("Usuario no encontrado.");

    if (user.lastRechargeAt) {
      const nextAvailable = user.lastRechargeAt.getTime() + COOLDOWN_MS;
      if (Date.now() < nextAvailable) {
        throw HttpError.tooManyRequests("Aún no puedes recargar créditos.", {
          msRemaining: nextAvailable - Date.now(),
        });
      }
    }

    const previousBalance = decimalToNumber(user.balance);
    const newBalance = previousBalance + env.DAILY_RECHARGE_AMOUNT;
    const now = new Date();

    const updated = await tx.user.update({
      where: { id: userId },
      data: { balance: toMoney(newBalance), lastRechargeAt: now },
    });

    await tx.transaction.create({
      data: {
        userId,
        type: "DAILY_RECHARGE",
        amount: toMoney(env.DAILY_RECHARGE_AMOUNT),
        previousBalance: toMoney(previousBalance),
        newBalance: toMoney(newBalance),
        description: "Recarga diaria de créditos gratuitos",
      },
    });

    return { balance: decimalToNumber(updated.balance) };
  });
}

export async function getHistory(userId: string, query: HistoryQuery) {
  const rounds = await prisma.gameRound.findMany({
    where: { userId, ...(query.game ? { game: query.game } : {}) },
    orderBy: { createdAt: "desc" },
    take: query.take,
    ...(query.cursor ? { skip: 1, cursor: { id: query.cursor } } : {}),
  });

  return {
    history: rounds.map((r) => ({
      roundId: r.id,
      game: r.game,
      date: r.createdAt.toISOString(),
      betAmount: decimalToNumber(r.betAmount),
      payout: decimalToNumber(r.payout),
      profitLoss: decimalToNumber(r.profitLoss),
      result: r.result,
      detail: r.detail,
      serverSeedHash: r.serverSeedHash,
      serverSeed: r.serverSeed,
      clientSeed: r.clientSeed,
      nonce: r.nonce,
    })),
    nextCursor: rounds.length === query.take ? rounds[rounds.length - 1]?.id ?? null : null,
  };
}
