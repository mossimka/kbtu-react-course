import { z } from 'zod';

export const favoriteBodySchema = z.object({
  creatureId: z.string().uuid('Invalid creatureId'),
});

export type FavoriteBodyInput = z.infer<typeof favoriteBodySchema>;
