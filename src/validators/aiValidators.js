import { z } from 'zod';

export const catalogRequestSchema = z.object({
  product_name: z.string().min(2),
  description: z.string().min(10),
  materials: z.array(z.string().min(2)).min(1)
});

export const impactRequestSchema = z.object({
  order_reference: z.string().min(2),
  items: z.array(
    z.object({
      product_id: z.number().int().positive(),
      quantity: z.number().int().positive()
    })
  ).min(1)
});
