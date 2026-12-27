import { describe, it, expect } from 'vitest';
import {
  calculateShippingCost,
  computeValidatedOrder,
  type CatalogProductForOrder,
} from '../packages/shared/src/lib/pricing';

const sampleCatalog: CatalogProductForOrder[] = [
  {
    id: 1,
    name: 'Classic Aviator Gold',
    slug: 'classic-aviator-gold',
    price: 8500,
    stock_count: 5,
    images: ['https://example.com/aviator.jpg'],
  },
  {
    id: 2,
    name: 'Reading Pro +2.00',
    slug: 'reading-pro-200',
    price: 799,
    stock_count: 3,
    images: ['https://example.com/reading.jpg'],
  },
];

describe('Order pricing & stock validation', () => {
  it('computes shipping charges accurately around the 2000 INR threshold', () => {
    expect(calculateShippingCost(0)).toBe(0);
    expect(calculateShippingCost(799)).toBe(99);
    expect(calculateShippingCost(1999)).toBe(99);
    expect(calculateShippingCost(2000)).toBe(0);
    expect(calculateShippingCost(8500)).toBe(0);
  });

  it('computes authoritative totals from catalog prices', () => {
    const result = computeValidatedOrder(
      [{ productId: '2', quantity: 2 }],
      sampleCatalog
    );
    expect(result.subtotal).toBe(1598);
    expect(result.shipping).toBe(99);
    expect(result.total).toBe(1697);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].price).toBe(799);
  });

  it('aggregates duplicate product lines and enforces stock limits', () => {
    expect(() =>
      computeValidatedOrder(
        [
          { productId: '2', quantity: 2 },
          { productId: '2', quantity: 2 },
        ],
        sampleCatalog
      )
    ).toThrow(/Insufficient stock/i);
  });

  it('rejects empty cart, invalid IDs, negative quantities, and excessive quantities', () => {
    expect(() => computeValidatedOrder([], sampleCatalog)).toThrow();
    expect(() =>
      computeValidatedOrder([{ productId: 'abc', quantity: 1 }], sampleCatalog)
    ).toThrow();
    expect(() =>
      computeValidatedOrder([{ productId: 1, quantity: 0 }], sampleCatalog)
    ).toThrow();
    expect(() =>
      computeValidatedOrder([{ productId: 1, quantity: -2 }], sampleCatalog)
    ).toThrow();
    expect(() =>
      computeValidatedOrder([{ productId: 1, quantity: 11 }], sampleCatalog)
    ).toThrow();
    expect(() =>
      computeValidatedOrder([{ productId: 999, quantity: 1 }], sampleCatalog)
    ).toThrow();
  });
});
