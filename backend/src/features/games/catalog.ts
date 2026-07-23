export interface GameCatalogEntry {
  code: "DICE" | "SLOTS" | "BLACKJACK";
  slug: string;
  name: string;
  description: string;
  rules: string;
  minBet: number;
  maxBet: number;
  enabled: boolean;
}

/**
 * Single source of truth for which games exist, their betting limits and
 * copy. Enabling/disabling a game or tuning limits is now a config change
 * instead of a database migration + seed, which is what the original
 * `game` / `game_status` lookup tables were for.
 */
export const GAME_CATALOG: GameCatalogEntry[] = [
  {
    code: "DICE",
    slug: "dice",
    name: "Dados",
    description: "Elige un número y lanza el dado virtual, provably fair.",
    rules: "Elige un número entre 1 y 6. Si el dado coincide, ganas x5 tu apuesta.",
    minBet: 1,
    maxBet: 5000,
    enabled: true,
  },
  {
    code: "SLOTS",
    slug: "slots",
    name: "Tragamonedas",
    description: "Gira los 3 rodillos y busca combinaciones ganadoras.",
    rules: "3 símbolos iguales paga 10x. 2 símbolos iguales paga 2x. 💎💎💎 paga 25x.",
    minBet: 1,
    maxBet: 5000,
    enabled: true,
  },
  {
    code: "BLACKJACK",
    slug: "blackjack",
    name: "Blackjack",
    description: "Juega contra la casa con un mazo de 52 cartas justo y sin repetición.",
    rules:
      "El más cercano a 21 sin pasarse gana. Blackjack paga 2.5x. Puedes doblar tu apuesta tras las primeras dos cartas.",
    minBet: 1,
    maxBet: 5000,
    enabled: true,
  },
];

export function getGameOrThrow(code: GameCatalogEntry["code"]): GameCatalogEntry {
  const game = GAME_CATALOG.find((g) => g.code === code);
  if (!game) throw new Error(`Juego desconocido: ${code}`);
  return game;
}
