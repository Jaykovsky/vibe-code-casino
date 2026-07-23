export type GameCode = "DICE" | "SLOTS" | "BLACKJACK";
export type RoundResult = "WIN" | "LOSE" | "PUSH" | "BLACKJACK";

export interface GameCatalogEntry {
  code: GameCode;
  slug: string;
  name: string;
  description: string;
  rules: string;
  minBet: number;
  maxBet: number;
  enabled: boolean;
}

export interface Fairness {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}

export interface DiceResult {
  roundId: string;
  targetNumber: number;
  diceResult: number;
  result: "WIN" | "LOSE";
  payout: number;
  profitLoss: number;
  balance: number;
  fairness: Fairness;
}

export interface SlotsResult {
  roundId: string;
  reelResult: string[];
  outcome: "JACKPOT" | "THREE_EQUAL" | "TWO_EQUAL" | "LOSE";
  result: "WIN" | "LOSE";
  payout: number;
  profitLoss: number;
  balance: number;
  fairness: Fairness;
}

export interface BlackjackInProgress {
  finished: false;
  handId: string;
  playerHand: number[];
  playerScore: number;
  dealerHand: number[];
  balance?: number;
  canDouble?: boolean;
}

export interface BlackjackFinished {
  finished: true;
  handId: string;
  playerHand: number[];
  playerScore: number;
  dealerHand: number[];
  dealerScore: number;
  result: RoundResult;
  payout: number;
  profitLoss: number;
  balance: number;
  roundId: string;
  fairness: Fairness;
}

export type BlackjackState = BlackjackInProgress | BlackjackFinished;

export interface HistoryEntry {
  roundId: string;
  game: GameCode;
  date: string;
  betAmount: number;
  payout: number;
  profitLoss: number;
  result: RoundResult;
  detail: unknown;
  serverSeedHash: string;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export interface RechargeStatus {
  balance: number;
  canRecharge: boolean;
  msRemaining: number;
  rechargeAmount: number;
}
