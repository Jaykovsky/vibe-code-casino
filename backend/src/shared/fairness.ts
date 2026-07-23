import crypto from "node:crypto";

/**
 * Provably-fair round generator, in the same spirit as commercial crypto
 * casinos: the server commits to a secret `serverSeed` up front by publishing
 * only its SHA-256 hash. The round is resolved from
 * HMAC_SHA256(serverSeed, `${clientSeed}:${nonce}:${cursor}`), and once the
 * round is settled the raw serverSeed is revealed so the player can
 * recompute every draw and confirm the server didn't change the outcome
 * after the bet was placed.
 */
export interface FairnessSeed {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}

export function generateServerSeed(): { serverSeed: string; serverSeedHash: string } {
  const serverSeed = crypto.randomBytes(32).toString("hex");
  const serverSeedHash = crypto.createHash("sha256").update(serverSeed).digest("hex");
  return { serverSeed, serverSeedHash };
}

export function normalizeClientSeed(clientSeed?: string | null): string {
  const trimmed = (clientSeed ?? "").trim();
  if (trimmed && trimmed.length <= 64) return trimmed;
  return crypto.randomBytes(8).toString("hex");
}

/**
 * `nonce` is stored in a Postgres `INT4` column, so it must fit a 32-bit
 * signed integer — `Date.now()` (13-digit ms timestamp) doesn't. A fresh
 * serverSeed is generated per round, so the nonce only needs to be unique
 * within that round, not time-derived.
 */
export function generateNonce(): number {
  return crypto.randomInt(2_147_483_647);
}

/**
 * A deterministic float stream derived from the fairness seed. Every call to
 * `next()` returns the next float in [0, 1) and advances an internal cursor,
 * so a full game round (multiple dice/cards/reels) is reproducible end to
 * end from the three seed values alone.
 */
export function createFairStream(seed: FairnessSeed) {
  let cursor = 0;

  function next(): number {
    const hmac = crypto
      .createHmac("sha256", seed.serverSeed)
      .update(`${seed.clientSeed}:${seed.nonce}:${cursor}`)
      .digest();
    cursor += 1;
    // Use the first 6 bytes for ~48 bits of entropy -> float in [0, 1)
    const int = hmac.readUIntBE(0, 6);
    return int / 2 ** 48;
  }

  function nextInt(maxExclusive: number): number {
    return Math.floor(next() * maxExclusive);
  }

  return { next, nextInt };
}

export function verifyFairness(seed: FairnessSeed): boolean {
  const computedHash = crypto.createHash("sha256").update(seed.serverSeed).digest("hex");
  return computedHash === seed.serverSeedHash;
}

/** Fisher-Yates shuffle driven by the fair stream — used to build blackjack shoes. */
export function fairShuffle<T>(items: T[], rng: { nextInt(max: number): number }): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rng.nextInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
