import { z } from 'zod';

export const createGameSchema = z.object({
  turfName: z.string().trim().min(1, 'Turf name is required').max(100, 'Turf name is too long'),
  playedAt: z.iso.date('Pick a date'),
  feePerPlayer: z
    .int('Fee must be a whole number')
    .min(1, 'Fee must be at least 1 taka')
    .max(1000, 'Fee is too high'),
  playerIds: z.array(z.int32().positive()).min(1, 'Pick at least one player'),
});

export type CreateGameInput = z.infer<typeof createGameSchema>;