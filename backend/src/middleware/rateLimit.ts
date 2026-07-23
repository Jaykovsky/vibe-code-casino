import rateLimit from "express-rate-limit";
import type { Request } from "express";

/**
 * Throttles bet placement per authenticated user (falling back to IP for
 * unauthenticated calls) so a scripted client can't hammer the RNG/ledger.
 */
export const gamePlayLimiter = rateLimit({
  windowMs: 10_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => req.userId ?? req.ip ?? "anonymous",
  message: { error: "Estás jugando demasiado rápido. Espera unos segundos." },
});

export const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Intenta de nuevo en un minuto." },
});
