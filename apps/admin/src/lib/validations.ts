import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const adminProductTryOnSchema = z.object({
  enabled: z.boolean().default(false),
  overlayUrl: z
    .string()
    .url('Try-on PNG overlay must be a valid URL')
    .nullable()
    .optional()
    .default(null),
  aspectRatio: z
    .number()
    .min(0.5, 'Aspect ratio must be between 0.5 and 6')
    .max(6, 'Aspect ratio must be between 0.5 and 6')
    .default(2.4),
  scaleFactor: z
    .number()
    .min(0.8, 'Scale factor must be between 0.8 and 4.5')
    .max(4.5, 'Scale factor must be between 0.8 and 4.5')
    .default(2.15),
  offsetX: z
    .number()
    .min(-1, 'Horizontal offset must be between -1 and 1')
    .max(1, 'Horizontal offset must be between -1 and 1')
    .default(0),
  offsetY: z
    .number()
    .min(-1, 'Vertical offset must be between -1 and 1')
    .max(1, 'Vertical offset must be between -1 and 1')
    .default(0),
  colorVariants: z
    .array(
      z.object({
        color: z.string().trim().min(1, 'Variant color name is required'),
        overlayUrl: z.string().url('Variant overlay must be a valid URL'),
      })
    )
    .max(12)
    .default([]),
});

const adminProductBaseSchema = z.object({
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
  tryOn: adminProductTryOnSchema.optional(),
  description: z.string().min(1, 'Description is required'),
  features: z.array(z.string()).default([]),
  isNewArrival: z.boolean().default(false),
});

export const adminProductSchema = adminProductBaseSchema.refine(
  (val) => !val.tryOn?.enabled || Boolean(val.tryOn.overlayUrl),
  {
    message: 'Upload a transparent PNG overlay before enabling Virtual Try-On',
    path: ['tryOn', 'overlayUrl'],
  }
);

export const adminProductUpdateSchema = adminProductBaseSchema
  .partial()
  .refine((val) => !val.tryOn?.enabled || Boolean(val.tryOn.overlayUrl), {
    message: 'Upload a transparent PNG overlay before enabling Virtual Try-On',
    path: ['tryOn', 'overlayUrl'],
  });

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
