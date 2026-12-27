export interface CatalogProductForOrder {
  id: number;
  name: string;
  slug: string;
  price: number | string;
  stock_count: number;
  images?: string[];
}

export interface RequestedOrderItem {
  productId: string | number;
  quantity: number;
}

export interface ValidatedOrderItem {
  product_id: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
}

export interface ComputedOrderTotals {
  items: ValidatedOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export function calculateShippingCost(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal < 2000 ? 99 : 0;
}

export function computeValidatedOrder(
  requestedItems: RequestedOrderItem[],
  catalogProducts: CatalogProductForOrder[]
): ComputedOrderTotals {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error('Cart must contain at least one item');
  }

  const aggregated = new Map<number, number>();
  for (const item of requestedItems) {
    const id = Number(item.productId);
    const qty = Number(item.quantity);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('Invalid product ID in cart');
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      throw new Error('Quantity must be an integer between 1 and 10');
    }
    aggregated.set(id, (aggregated.get(id) ?? 0) + qty);
  }

  const productMap = new Map<number, CatalogProductForOrder>(
    catalogProducts.map((p) => [Number(p.id), p])
  );

  const items: ValidatedOrderItem[] = [];
  let subtotal = 0;

  for (const [productId, quantity] of Array.from(aggregated.entries())) {
    const product = productMap.get(productId);
    if (!product) {
      throw new Error(`Product ${productId} is no longer available`);
    }
    const unitPrice = Number(product.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new Error(`Invalid price configured for ${product.name}`);
    }
    if (product.stock_count < quantity) {
      throw new Error(
        `Insufficient stock for ${product.name} (${product.stock_count} available)`
      );
    }

    subtotal += unitPrice * quantity;
    items.push({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0] || '',
      price: unitPrice,
      quantity,
    });
  }

  const shipping = calculateShippingCost(subtotal);
  const total = subtotal + shipping;

  return { items, subtotal, shipping, total };
}
