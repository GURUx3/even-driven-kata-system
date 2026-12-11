import { z } from 'zod';

export const bookTicketsSchema = z
  .object({
    tickets: z.number().int().min(1),
  })
  .strict();

export const addSeatsSchema = z
  .object({
    seats: z.number().int().min(1),
  })
  .strict();
