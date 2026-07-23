import { z } from "zod";

export const playSlotsSchema = z.object({
  betAmount: z.number().positive(),
  clientSeed: z.string().max(64).optional(),
});

export type PlaySlotsInput = z.infer<typeof playSlotsSchema>;
