import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).default(''),
  priceCents: z.number().int().min(0).max(100_000_000),
  imageUrl: z.union([z.url(), z.literal('')]).default(''),
});
