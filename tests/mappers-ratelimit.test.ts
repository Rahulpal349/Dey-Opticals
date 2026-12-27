import { describe, it, expect } from 'vitest';
import {
  mapProduct,
  mapOrder,
  mapBooking,
  mapMessage,
  mapUser,
} from '../packages/shared/src/lib/mappers';
import { rateLimit } from '../packages/shared/src/lib/rateLimit';

describe('Shared DTO mappers', () => {
  it('maps Postgres rows into clean camelCase DTOs with string IDs', () => {
    const product = mapProduct({
      id: 42,
      name: 'Blue Block Pro',
      slug: 'blue-block-pro',
      brand: 'Dey Basics',
      category: 'computer-glasses',
      frame_shape: 'round',
      price: '1499.00',
      mrp: '2999.00',
      discount_percent: 50,
      stock_count: 15,
      images: ['https://example.com/1.jpg'],
      description: 'Blue light filter',
      features: [
        'TR90',
        '__color__:Obsidian Black',
        '__tryon__:{"enabled":true,"overlayUrl":"https://example.com/overlay.png","aspectRatio":2.4,"scaleFactor":2.1,"offsetX":0,"offsetY":-0.05,"colorVariants":[]}',
      ],
      colors: ['Classic Gold'],
      is_new_arrival: true,
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
    });

    expect(product.id).toBe('42');
    expect(product.price).toBe(1499);
    expect(product.mrp).toBe(2999);
    expect(product.frameShape).toBe('round');
    expect(product.isNewArrival).toBe(true);
    expect(product.features).toEqual(['TR90']);
    expect(product.colors).toEqual(['Classic Gold', 'Obsidian Black']);
    expect(product.tryOn.enabled).toBe(true);
    expect(product.tryOn.overlayUrl).toBe('https://example.com/overlay.png');
    expect(product.tryOn.offsetY).toBe(-0.05);

    const order = mapOrder({
      id: 7,
      user_id: 'user-uuid',
      razorpay_order_id: 'order_123',
      payment_id: 'pay_456',
      shipping_address: {
        name: 'Test',
        phone: '9876543210',
        address: 'Beliatore',
        city: 'Bankura',
        state: 'WB',
        pincode: '722203',
      },
      subtotal: '1499.00',
      total: '1598.00',
      order_status: 'confirmed',
      payment_status: 'captured',
      webhook_log: [],
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
      order_items: [
        {
          id: 1,
          order_id: 7,
          product_id: 42,
          name: 'Blue Block Pro',
          image: 'https://example.com/1.jpg',
          price: '1499.00',
          quantity: 1,
          slug: 'blue-block-pro',
        },
      ],
    });

    expect(order.id).toBe('7');
    expect(order.orderId).toBe('order_123');
    expect(order.total).toBe(1598);
    expect(order.items[0].productId).toBe('42');

    const booking = mapBooking({
      id: 3,
      name: 'Customer',
      phone: '9876543210',
      address: 'Beliatore',
      date: '2026-12-28',
      time_slot: 'Morning',
      status: 'pending',
      created_at: '2026-12-01T00:00:00Z',
    });
    expect(booking.id).toBe('3');
    expect(booking.timeSlot).toBe('Morning');

    const msg = mapMessage({
      id: 9,
      name: 'Customer',
      email: 'c@example.com',
      message: 'Hello',
      is_read: false,
      created_at: '2026-12-01T00:00:00Z',
    });
    expect(msg.isRead).toBe(false);

    const user = mapUser(
      {
        id: 'uuid-1',
        name: 'Rahul',
        email: 'rahul@example.com',
        phone: null,
        role: 'customer',
        created_at: '2026-12-01T00:00:00Z',
        updated_at: '2026-12-01T00:00:00Z',
      },
      []
    );
    expect(user.id).toBe('uuid-1');
    expect(user.phone).toBeUndefined();
  });

  it('enforces per-identifier rate limits', () => {
    const key = `test_rate_${Date.now()}`;
    expect(rateLimit(key, 2, 60_000)).toBe(true);
    expect(rateLimit(key, 2, 60_000)).toBe(true);
    expect(rateLimit(key, 2, 60_000)).toBe(false);
  });
});
