import { z } from 'zod';

export const paySchema = z.object({
  orderId: z.number().int().positive(),
});
