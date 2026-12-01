import { z } from 'zod';

export const leaderboardQuerySchema = z.object({
  criterio: z.enum(['mmr', 'xp']).default('mmr'),
  limite: z.coerce.number().int().min(1).max(100).default(20),
});