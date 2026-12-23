import { z } from "zod";

export const ProductSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(1),
  categoryId: z.string().min(1),
  basePrice: z.number().nonnegative(),
  printTimeH: z.number().int().nonnegative().optional(),
  images: z.array(z.string()).default([]),
  modelUrl: z.string().optional(),
  modelPoster: z.string().optional(),
  maxSizeCm: z.number().positive().default(26),
  active: z.boolean().default(true),
  sizes: z
    .array(
      z.object({
        label: z.string().min(1),
        extraCost: z.number().nonnegative().default(0),
      })
    )
    .default([]),
  colorIds: z.array(z.string()).default([]),
});

export const ColorSchema = z.object({
  name: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  material: z.string().min(1),
  extraCost: z.number().nonnegative().default(0),
  inStock: z.boolean().default(true),
});

export const OrderSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        colorId: z.string(),
        sizeId: z.string().optional(),
        sizeXcm: z.number().positive().optional(),
        sizeYcm: z.number().positive().optional(),
        sizeZcm: z.number().positive().optional(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});