import { z } from "zod";

export const startHandSchema = z.object({
  betAmount: z.number().positive(),
  clientSeed: z.string().max(64).optional(),
});

export const handIdSchema = z.object({
  handId: z.string().min(1),
});

export type StartHandInput = z.infer<typeof startHandSchema>;
export type HandIdInput = z.infer<typeof handIdSchema>;
