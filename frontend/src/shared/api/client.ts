import type {
  GameCatalogEntry,
  DiceResult,
  SlotsResult,
  BlackjackState,
  HistoryEntry,
  RechargeStatus,
} from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include", // send the better-auth session cookie
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Ocurrió un error inesperado.") as Error & {
      msRemaining?: number;
    };
    if (typeof data.msRemaining === "number") error.msRemaining = data.msRemaining;
    throw error;
  }
  return data as T;
}

function post<T>(path: string, body?: unknown) {
  return request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });
}

export const api = {
  me: () => request<{ userId: string; username: string; balance: number }>("/api/wallet/me"),
  rechargeStatus: () => request<RechargeStatus>("/api/wallet/recharge-status"),
  recharge: () => post<{ balance: number }>("/api/wallet/recharge"),
  history: (params?: { game?: string; take?: number }) => {
    const query = new URLSearchParams();
    if (params?.game) query.set("game", params.game);
    if (params?.take) query.set("take", String(params.take));
    const qs = query.toString();
    return request<{ history: HistoryEntry[]; nextCursor: string | null }>(
      `/api/wallet/history${qs ? `?${qs}` : ""}`
    );
  },

  listGames: () => request<{ games: GameCatalogEntry[] }>("/api/games"),

  playDice: (payload: { betAmount: number; targetNumber: number; clientSeed?: string }) =>
    post<DiceResult>("/api/games/dice/play", payload),

  playSlots: (payload: { betAmount: number; clientSeed?: string }) =>
    post<SlotsResult>("/api/games/slots/play", payload),

  blackjackStart: (payload: { betAmount: number; clientSeed?: string }) =>
    post<BlackjackState>("/api/games/blackjack/start", payload),
  blackjackHit: (handId: string) => post<BlackjackState>("/api/games/blackjack/hit", { handId }),
  blackjackStand: (handId: string) => post<BlackjackState>("/api/games/blackjack/stand", { handId }),
  blackjackDouble: (handId: string) => post<BlackjackState>("/api/games/blackjack/double", { handId }),
};
