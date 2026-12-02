import { z } from 'zod';

export const adoptionInputSchema = z.object({
  creatureId: z.string().uuid('Invalid creatureId'),
  habitatId: z.string().uuid('Invalid habitatId'),
});

export type AdoptionInput = z.infer<typeof adoptionInputSchema>;
