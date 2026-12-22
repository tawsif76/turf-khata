import { z } from 'zod';

export const createPlayerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Name is too long'),
});

export type CreatePlayerInput = z.infer<typeof createPlayerSchema>;

export type Player = {
  id: number;
  name: string;
};