import { prisma } from "../../../lib/prisma";
import { HttpError } from "../../../shared/httpError";
import { decimalToNumber } from "../../../shared/money";
import { getGameOrThrow } from "../catalog";
import { assertValidBet, debitBalance, settleDeferredRound } from "../engine/betting";
import {
  createFairStream,
  generateNonce,
  generateServerSeed,
  normalizeClientSeed,
} from "../../../shared/fairness";
import { buildShuffledDeck, calculateScore, calculatePayout, evaluateResult } from "./cards";
import type { StartHandInput } from "./blackjack.schemas";

function playDealer(deck: number[], dealerHand: number[], drawIndex: number) {
  const hand = [...dealerHand];
  let cursor = drawIndex;
  while (calculateScore(hand) < 17) {
    hand.push(deck[cursor]);
    cursor += 1;
  }
  return { dealerHand: hand, drawIndex: cursor };
}

async function loadActiveHand(userId: string, handId: string) {
  const hand = await prisma.blackjackHand.findUnique({ where: { id: handId } });
  if (!hand || hand.userId !== userId || hand.status !== "IN_PROGRESS") {
    throw HttpError.notFound("Partida no encontrada o ya finalizada.");
  }
  return hand;
}

async function finishHand(params: {
  handId: string;
  userId: string;
  betAmount: number;
  playerHand: number[];
  dealerHand: number[];
  deck: number[];
  drawIndex: number;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}) {
  const result = evaluateResult(params.playerHand, params.dealerHand);
  const payout = calculatePayout(params.betAmount, result);

  const settlement = await prisma.$transaction(async (tx) => {
    const round = await settleDeferredRound(tx, {
      userId: params.userId,
      game: "BLACKJACK",
      betAmount: params.betAmount,
      payout,
      result,
      detail: {
        playerHand: params.playerHand,
        dealerHand: params.dealerHand,
        playerScore: calculateScore(params.playerHand),
        dealerScore: calculateScore(params.dealerHand),
      },
      fairness: {
        serverSeed: params.serverSeed,
        serverSeedHash: params.serverSeedHash,
        clientSeed: params.clientSeed,
        nonce: params.nonce,
      },
    });
    await tx.blackjackHand.update({
      where: { id: params.handId },
      data: {
        status: "FINISHED",
        playerHand: params.playerHand,
        dealerHand: params.dealerHand,
        drawIndex: params.drawIndex,
      },
    });
    return round;
  });

  return {
    finished: true as const,
    handId: params.handId,
    playerHand: params.playerHand,
    playerScore: calculateScore(params.playerHand),
    dealerHand: params.dealerHand,
    dealerScore: calculateScore(params.dealerHand),
    result,
    payout,
    profitLoss: settlement.profitLoss,
    balance: settlement.newBalance,
    roundId: settlement.roundId,
    fairness: {
      serverSeed: params.serverSeed,
      serverSeedHash: params.serverSeedHash,
      clientSeed: params.clientSeed,
      nonce: params.nonce,
    },
  };
}

export async function startHand(userId: string, input: StartHandInput) {
  const game = getGameOrThrow("BLACKJACK");
  const betAmount = assertValidBet(game, input.betAmount);

  const { serverSeed, serverSeedHash } = generateServerSeed();
  const clientSeed = normalizeClientSeed(input.clientSeed);
  const nonce = generateNonce();
  const stream = createFairStream({ serverSeed, serverSeedHash, clientSeed, nonce });
  const deck = buildShuffledDeck(stream);

  const playerHand = [deck[0], deck[1]];
  const dealerHand = [deck[2], deck[3]];
  const drawIndex = 4;
  const playerScore = calculateScore(playerHand);

  const { hand, newBalance } = await prisma.$transaction(async (tx) => {
    const { newBalance } = await debitBalance(tx, userId, betAmount);
    const hand = await tx.blackjackHand.create({
      data: {
        userId,
        betAmount,
        deck,
        drawIndex,
        playerHand,
        dealerHand,
        serverSeed,
        serverSeedHash,
        clientSeed,
        nonce,
        status: "IN_PROGRESS",
      },
    });
    return { hand, newBalance };
  });

  // Natural blackjack resolves immediately.
  if (playerScore === 21) {
    const { dealerHand: finalDealerHand, drawIndex: finalDrawIndex } = playDealer(
      deck,
      dealerHand,
      drawIndex
    );
    return finishHand({
      handId: hand.id,
      userId,
      betAmount,
      playerHand,
      dealerHand: finalDealerHand,
      deck,
      drawIndex: finalDrawIndex,
      serverSeed,
      serverSeedHash,
      clientSeed,
      nonce,
    });
  }

  return {
    finished: false as const,
    handId: hand.id,
    playerHand,
    playerScore,
    dealerHand: [dealerHand[0]], // dealer's hole card stays hidden
    balance: newBalance,
    canDouble: true,
    serverSeedHash,
  };
}

export async function hit(userId: string, handId: string) {
  const hand = await loadActiveHand(userId, handId);
  const playerHand = [...hand.playerHand, hand.deck[hand.drawIndex]];
  const drawIndex = hand.drawIndex + 1;
  const playerScore = calculateScore(playerHand);

  if (playerScore > 21) {
    return finishHand({
      handId: hand.id,
      userId,
      betAmount: decimalToNumber(hand.betAmount),
      playerHand,
      dealerHand: hand.dealerHand,
      deck: hand.deck,
      drawIndex,
      serverSeed: hand.serverSeed,
      serverSeedHash: hand.serverSeedHash,
      clientSeed: hand.clientSeed,
      nonce: hand.nonce,
    });
  }

  await prisma.blackjackHand.update({
    where: { id: hand.id },
    data: { playerHand, drawIndex },
  });

  return {
    finished: false as const,
    handId: hand.id,
    playerHand,
    playerScore,
    dealerHand: [hand.dealerHand[0]],
    canDouble: false,
  };
}

export async function stand(userId: string, handId: string) {
  const hand = await loadActiveHand(userId, handId);
  const { dealerHand, drawIndex } = playDealer(hand.deck, hand.dealerHand, hand.drawIndex);

  return finishHand({
    handId: hand.id,
    userId,
    betAmount: decimalToNumber(hand.betAmount),
    playerHand: hand.playerHand,
    dealerHand,
    deck: hand.deck,
    drawIndex,
    serverSeed: hand.serverSeed,
    serverSeedHash: hand.serverSeedHash,
    clientSeed: hand.clientSeed,
    nonce: hand.nonce,
  });
}

export async function doubleDown(userId: string, handId: string) {
  const hand = await loadActiveHand(userId, handId);
  if (hand.playerHand.length !== 2 || hand.doubledDown) {
    throw HttpError.badRequest("Solo puedes doblar con tus dos primeras cartas.");
  }

  const extraBet = decimalToNumber(hand.betAmount);
  const playerHand = [...hand.playerHand, hand.deck[hand.drawIndex]];
  const newBetAmount = extraBet * 2;
  const drawIndex = hand.drawIndex + 1;

  await prisma.$transaction(async (tx) => {
    await debitBalance(tx, userId, extraBet);
    await tx.blackjackHand.update({
      where: { id: hand.id },
      data: { playerHand, drawIndex, betAmount: newBetAmount, doubledDown: true },
    });
  });

  const playerScore = calculateScore(playerHand);
  if (playerScore > 21) {
    return finishHand({
      handId: hand.id,
      userId,
      betAmount: newBetAmount,
      playerHand,
      dealerHand: hand.dealerHand,
      deck: hand.deck,
      drawIndex,
      serverSeed: hand.serverSeed,
      serverSeedHash: hand.serverSeedHash,
      clientSeed: hand.clientSeed,
      nonce: hand.nonce,
    });
  }

  const dealerResult = playDealer(hand.deck, hand.dealerHand, drawIndex);
  return finishHand({
    handId: hand.id,
    userId,
    betAmount: newBetAmount,
    playerHand,
    dealerHand: dealerResult.dealerHand,
    deck: hand.deck,
    drawIndex: dealerResult.drawIndex,
    serverSeed: hand.serverSeed,
    serverSeedHash: hand.serverSeedHash,
    clientSeed: hand.clientSeed,
    nonce: hand.nonce,
  });
}
