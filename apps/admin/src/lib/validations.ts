import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const adminProductSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  slug: z.string().optional(),
  brand: z.string().min(1, 'Brand is required').default('Dey Opticals'),
  category: z.enum([
    'eyeglasses',
    'sunglasses',
    'contact-lenses',
    'kids-glasses',
    'computer-glasses',
    'reading-glasses',
    'sports-glasses',
  ]),
  frameShape: z.enum([
    'rectangle',
    'cat-eye',
    'aviator',
    'geometric',
    'round',
    'clubmaster',
    'square',
  ]),
  price: z.number().min(0, 'Price must be 0 or greater'),
  mrp: z.number().min(0, 'MRP must be 0 or greater'),
  stockCount: z.number().int().min(0, 'Stock count cannot be negative'),
  images: z
    .array(z.string().url('Each image must be a valid URL'))
    .min(1, 'At least 1 image is required')
    .max(10, 'You can add up to 10 product images'),
  colors: z
    .array(z.string().trim().min(1))
    .max(12, 'You can configure up to 12 colors')
    .default([]),
  description: z.string().min(1, 'Description is required'),
  features: z.array(z.string()).default([]),
  isNewArrival: z.boolean().default(false),
});

export const adminProductUpdateSchema = adminProductSchema.partial();

export const adminOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'pending',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled',
  ]),
});

export const adminBookingUpdateSchema = z.object({
  id: z.union([z.string().min(1), z.number().int().positive()]),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
});

export const adminMessageUpdateSchema = z.object({
  id: z.union([z.string().min(1), z.number().int().positive()]),
  isRead: z.boolean(),
});
