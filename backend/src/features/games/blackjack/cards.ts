import { fairShuffle } from "../../../shared/fairness";

/** Ranks are stored as 1-13 (A=1, J=11, Q=12, K=13); suits don't affect scoring or payout. */
export function buildShuffledDeck(rng: { nextInt(max: number): number }): number[] {
  const deck: number[] = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 1; rank <= 13; rank++) deck.push(rank);
  }
  return fairShuffle(deck, rng);
}

export function calculateScore(hand: number[]): number {
  let score = 0;
  let aces = 0;
  for (const card of hand) {
    if (card === 1) {
      aces += 1;
      score += 11;
    } else if (card >= 11) {
      score += 10;
    } else {
      score += card;
    }
  }
  while (score > 21 && aces > 0) {
    score -= 10;
    aces -= 1;
  }
  return score;
}

export type BlackjackResult = "WIN" | "LOSE" | "PUSH" | "BLACKJACK";

export function evaluateResult(
  playerHand: number[],
  dealerHand: number[]
): BlackjackResult {
  const playerScore = calculateScore(playerHand);
  const dealerScore = calculateScore(dealerHand);
  const playerBJ = playerHand.length === 2 && playerScore === 21;
  const dealerBJ = dealerHand.length === 2 && dealerScore === 21;

  if (playerScore > 21) return "LOSE";
  if (playerBJ && !dealerBJ) return "BLACKJACK";
  if (dealerBJ && !playerBJ) return "LOSE";
  if (dealerScore > 21) return "WIN";
  if (playerScore > dealerScore) return "WIN";
  if (playerScore < dealerScore) return "LOSE";
  return "PUSH";
}

export function calculatePayout(betAmount: number, result: BlackjackResult): number {
  if (result === "BLACKJACK") return Math.round(betAmount * 2.5 * 100) / 100;
  if (result === "WIN") return betAmount * 2;
  if (result === "PUSH") return betAmount;
  return 0;
}
