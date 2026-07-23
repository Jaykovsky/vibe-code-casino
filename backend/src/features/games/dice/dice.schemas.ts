import { z } from "zod";

export const playDiceSchema = z.object({
  betAmount: z.number().positive(),
  targetNumber: z.number().int().min(1).max(6),
  clientSeed: z.string().max(64).optional(),
});

export type PlayDiceInput = z.infer<typeof playDiceSchema>;
