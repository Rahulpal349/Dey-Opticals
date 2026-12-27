import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .regex(/^\d{10}$/, 'Phone must be a valid 10-digit number')
    .optional()
    .or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export const bookingSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be a valid 10-digit number'),
  address: z.string().min(10, 'Full address is required'),
  date: z.string(),
  timeSlot: z.enum(['Morning', 'Afternoon', 'Evening']),
});

export const orderItemInputSchema = z.object({
  productId: z.union([z.string().min(1), z.number().int().positive()]),
  quantity: z.number().int().min(1).max(10),
});

export const shippingAddressSchema = z.object({
  name: z.string().min(2, 'Recipient name is required'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be a valid 10-digit number'),
  address: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be a 6-digit number'),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1, 'Cart cannot be empty'),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  orderData: z.object({
    items: z.array(orderItemInputSchema).min(1),
    shippingAddress: shippingAddressSchema,
  }),
});
