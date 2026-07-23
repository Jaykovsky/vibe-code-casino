import { z } from "zod";

export const historyQuerySchema = z.object({
  game: z.enum(["DICE", "SLOTS", "BLACKJACK"]).optional(),
  take: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});

export type HistoryQuery = z.infer<typeof historyQuerySchema>;
