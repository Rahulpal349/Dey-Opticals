import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  signupSchema,
  contactSchema,
  bookingSchema,
  shippingAddressSchema,
  createOrderSchema,
} from '../apps/storefront/src/lib/validations';
import {
  adminLoginSchema,
  adminProductSchema,
  adminOrderStatusSchema,
  adminBookingUpdateSchema,
} from '../apps/admin/src/lib/validations';

describe('Storefront validation schemas', () => {
  it('validates login and signup payloads', () => {
    expect(
      loginSchema.safeParse({ email: 'user@example.com', password: 'secret' }).success
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: 'not-an-email', password: '' }).success
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        name: 'Rahul Dey',
        email: 'rahul@example.com',
        phone: '',
        password: 'password123',
      }).success
    ).toBe(true);

    expect(
      signupSchema.safeParse({
        name: 'R',
        email: 'bad',
        phone: '123',
        password: 'short',
      }).success
    ).toBe(false);
  });

  it('validates shipping address, booking, contact, and createOrder schemas', () => {
    expect(
      shippingAddressSchema.safeParse({
        name: 'Rahul Dey',
        phone: '9876543210',
        address: 'Stall No 15, Beliatore',
        city: 'Bankura',
        state: 'West Bengal',
        pincode: '722203',
      }).success
    ).toBe(true);

    expect(
      shippingAddressSchema.safeParse({
        name: 'Rahul Dey',
        phone: '123',
        address: 'Stall',
        city: 'Bankura',
        state: 'WB',
        pincode: '123',
      }).success
    ).toBe(false);

    expect(
      bookingSchema.safeParse({
        name: 'Ayan Das',
        phone: '9876543210',
        address: 'Beliatore Main Road, Bankura',
        date: '2026-12-30',
        timeSlot: 'Morning',
      }).success
    ).toBe(true);

    expect(
      contactSchema.safeParse({
        name: 'Ayan',
        email: 'ayan@example.com',
        message: 'Looking for blue cut frames.',
      }).success
    ).toBe(true);

    expect(
      createOrderSchema.safeParse({
        items: [{ productId: '1', quantity: 2 }],
      }).success
    ).toBe(true);
    expect(
      createOrderSchema.safeParse({
        items: [{ productId: '1', quantity: -1 }],
      }).success
    ).toBe(false);
  });
});

describe('Admin validation schemas', () => {
  it('validates admin product, order status, booking status, and login schemas', () => {
    expect(
      adminLoginSchema.safeParse({
        email: 'admin@deyopticals.com',
        password: 'adminpassword123',
      }).success
    ).toBe(true);

    expect(
      adminProductSchema.safeParse({
        name: 'Classic Aviator',
        brand: 'Ray-Ban',
        category: 'sunglasses',
        frameShape: 'aviator',
        price: 8500,
        mrp: 10500,
        stockCount: 10,
        images: ['https://example.com/1.jpg'],
        colors: ['Gold', 'Black'],
        description: 'Classic metal aviator sunglasses',
        features: ['UV400'],
        isNewArrival: true,
      }).success
    ).toBe(true);

    expect(
      adminProductSchema.safeParse({
        name: 'No Colors Frame',
        brand: 'Ray-Ban',
        category: 'eyeglasses',
        frameShape: 'round',
        price: 1200,
        mrp: 1600,
        stockCount: 5,
        images: ['https://example.com/1.webp'],
        tryOn: {
          enabled: true,
          overlayUrl: 'https://example.com/aviator-overlay.png',
          aspectRatio: 2.45,
          scaleFactor: 2.15,
          offsetX: 0,
          offsetY: -0.02,
          colorVariants: [
            { color: 'Gold', overlayUrl: 'https://example.com/gold.png' },
          ],
        },
        description: 'Frame with try-on overlay configured',
      }).success
    ).toBe(true);

    expect(
      adminProductSchema.safeParse({
        name: 'Invalid Try-On Enabled Without PNG',
        brand: 'Ray-Ban',
        category: 'eyeglasses',
        frameShape: 'round',
        price: 1200,
        mrp: 1600,
        stockCount: 5,
        images: ['https://example.com/1.webp'],
        tryOn: {
          enabled: true,
          overlayUrl: null,
        },
        description: 'Should fail without PNG asset',
      }).success
    ).toBe(false);

    expect(
      adminProductSchema.safeParse({
        name: 'Ten Image Gallery',
        brand: 'Ray-Ban',
        category: 'sunglasses',
        frameShape: 'aviator',
        price: 8500,
        mrp: 10500,
        stockCount: 10,
        images: Array.from(
          { length: 10 },
          (_, i) => `https://example.com/${i + 1}.webp`
        ),
        description: 'Up to 10 images allowed',
      }).success
    ).toBe(true);

    expect(
      adminProductSchema.safeParse({
        name: 'Eleven Image Overflow',
        brand: 'Ray-Ban',
        category: 'sunglasses',
        frameShape: 'aviator',
        price: 8500,
        mrp: 10500,
        stockCount: 10,
        images: Array.from(
          { length: 11 },
          (_, i) => `https://example.com/${i + 1}.webp`
        ),
        description: 'Rejects more than 10 images',
      }).success
    ).toBe(false);

    expect(
      adminProductSchema.safeParse({
        name: 'Bad Product',
        brand: 'X',
        category: 'sunglasses',
        frameShape: 'aviator',
        price: -10,
        mrp: 100,
        stockCount: -1,
        images: ['not-a-url'],
        description: 'Desc',
      }).success
    ).toBe(false);

    expect(
      adminOrderStatusSchema.safeParse({ orderStatus: 'shipped' }).success
    ).toBe(true);
    expect(
      adminOrderStatusSchema.safeParse({ orderStatus: 'hacked' }).success
    ).toBe(false);
    expect(
      adminBookingUpdateSchema.safeParse({ id: '1', status: 'completed' }).success
    ).toBe(true);
  });
});
