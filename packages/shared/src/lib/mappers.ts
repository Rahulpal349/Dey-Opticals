import type {
  AddressDTO,
  AddressRow,
  BookingDTO,
  BookingRow,
  MessageDTO,
  MessageRow,
  OrderDTO,
  OrderItemDTO,
  OrderItemRow,
  OrderRow,
  ProductDTO,
  ProductRow,
  ProductTryOnConfig,
  ProfileRow,
  TryOnColorVariant,
  UserDTO,
} from '../types/database';

export const COLOR_FEATURE_PREFIX = '__color__:';
export const TRYON_FEATURE_PREFIX = '__tryon__:';

export const DEFAULT_TRYON_CONFIG: ProductTryOnConfig = {
  enabled: false,
  overlayUrl: null,
  aspectRatio: 2.4,
  scaleFactor: 2.15,
  offsetX: 0,
  offsetY: 0,
  colorVariants: [],
};

export function normalizeTryOnConfig(
  raw?: Partial<ProductTryOnConfig> | null
): ProductTryOnConfig {
  const aspectRatio = Number(raw?.aspectRatio);
  const scaleFactor = Number(raw?.scaleFactor);
  const offsetX = Number(raw?.offsetX);
  const offsetY = Number(raw?.offsetY);
  const colorVariants: TryOnColorVariant[] = Array.isArray(raw?.colorVariants)
    ? raw.colorVariants.filter(
        (v): v is TryOnColorVariant =>
          Boolean(v && typeof v.color === 'string' && typeof v.overlayUrl === 'string' && v.color.trim() && v.overlayUrl.trim())
      )
    : [];

  return {
    enabled: Boolean(raw?.enabled && raw?.overlayUrl),
    overlayUrl:
      typeof raw?.overlayUrl === 'string' && raw.overlayUrl.trim()
        ? raw.overlayUrl.trim()
        : null,
    aspectRatio:
      Number.isFinite(aspectRatio) && aspectRatio >= 0.5 && aspectRatio <= 6
        ? aspectRatio
        : DEFAULT_TRYON_CONFIG.aspectRatio,
    scaleFactor:
      Number.isFinite(scaleFactor) && scaleFactor >= 0.8 && scaleFactor <= 4.5
        ? scaleFactor
        : DEFAULT_TRYON_CONFIG.scaleFactor,
    offsetX:
      Number.isFinite(offsetX) && offsetX >= -1 && offsetX <= 1 ? offsetX : 0,
    offsetY:
      Number.isFinite(offsetY) && offsetY >= -1 && offsetY <= 1 ? offsetY : 0,
    colorVariants,
  };
}

export function splitFeaturesAndMeta(
  rawFeatures: unknown,
  row?: Partial<ProductRow>
): { features: string[]; colors: string[]; tryOn: ProductTryOnConfig } {
  const features: string[] = [];
  const colors: string[] = [];
  const seenColors = new Set<string>();
  let fallbackTryOn: Partial<ProductTryOnConfig> | null = null;

  if (Array.isArray(row?.colors)) {
    for (const c of row.colors) {
      if (typeof c !== 'string') continue;
      const trimmed = c.trim();
      if (trimmed && !seenColors.has(trimmed.toLowerCase())) {
        seenColors.add(trimmed.toLowerCase());
        colors.push(trimmed);
      }
    }
  }

  if (Array.isArray(rawFeatures)) {
    for (const f of rawFeatures) {
      if (typeof f !== 'string') continue;
      if (f.startsWith(COLOR_FEATURE_PREFIX)) {
        const colorName = f.slice(COLOR_FEATURE_PREFIX.length).trim();
        if (colorName && !seenColors.has(colorName.toLowerCase())) {
          seenColors.add(colorName.toLowerCase());
          colors.push(colorName);
        }
      } else if (f.startsWith(TRYON_FEATURE_PREFIX)) {
        try {
          fallbackTryOn = JSON.parse(
            f.slice(TRYON_FEATURE_PREFIX.length)
          ) as Partial<ProductTryOnConfig>;
        } catch {
          // ignore malformed fallback metadata
        }
      } else {
        const trimmed = f.trim();
        if (trimmed) features.push(trimmed);
      }
    }
  }

  const hasNativeTryOn =
    row?.tryon_enabled !== undefined || row?.tryon_overlay_url !== undefined;

  const tryOn = hasNativeTryOn
    ? normalizeTryOnConfig({
        enabled: row?.tryon_enabled,
        overlayUrl: row?.tryon_overlay_url ?? null,
        aspectRatio:
          row?.tryon_aspect_ratio !== undefined && row?.tryon_aspect_ratio !== null
            ? Number(row.tryon_aspect_ratio)
            : undefined,
        scaleFactor:
          row?.tryon_scale_factor !== undefined && row?.tryon_scale_factor !== null
            ? Number(row.tryon_scale_factor)
            : undefined,
        offsetX:
          row?.tryon_offset_x !== undefined && row?.tryon_offset_x !== null
            ? Number(row.tryon_offset_x)
            : undefined,
        offsetY:
          row?.tryon_offset_y !== undefined && row?.tryon_offset_y !== null
            ? Number(row.tryon_offset_y)
            : undefined,
        colorVariants: Array.isArray(row?.tryon_color_variants)
          ? row.tryon_color_variants
          : undefined,
      })
    : normalizeTryOnConfig(fallbackTryOn);

  return { features, colors, tryOn };
}

export function splitFeaturesAndColors(
  rawFeatures: unknown,
  rawColors?: unknown
): { features: string[]; colors: string[] } {
  const { features, colors } = splitFeaturesAndMeta(rawFeatures, {
    colors: Array.isArray(rawColors) ? rawColors : undefined,
  });
  return { features, colors };
}

export function encodeFeaturesWithMetaFallback(
  features: string[],
  colors: string[],
  tryOn?: ProductTryOnConfig | null
): string[] {
  const cleanFeatures = features.filter(
    (f) =>
      !f.startsWith(COLOR_FEATURE_PREFIX) && !f.startsWith(TRYON_FEATURE_PREFIX)
  );
  const encodedColors = colors
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => `${COLOR_FEATURE_PREFIX}${c}`);
  const result = [...cleanFeatures, ...encodedColors];
  if (tryOn && (tryOn.enabled || tryOn.overlayUrl || tryOn.colorVariants.length > 0)) {
    result.push(`${TRYON_FEATURE_PREFIX}${JSON.stringify(normalizeTryOnConfig(tryOn))}`);
  }
  return result;
}

export function encodeFeaturesWithColorsFallback(
  features: string[],
  colors: string[]
): string[] {
  return encodeFeaturesWithMetaFallback(features, colors);
}

export function isMissingColorsColumnError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as { code?: string; message?: string };
  const msg = (errObj.message || '').toLowerCase();
  return (
    (errObj.code === 'PGRST204' ||
      errObj.code === '42703' ||
      msg.includes('column')) &&
    (msg.includes('colors') || msg.includes('tryon_'))
  );
}

export function mapProduct(row: ProductRow): ProductDTO {
  const { features, colors, tryOn } = splitFeaturesAndMeta(row.features, row);
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    brand: row.brand,
    category: row.category,
    frameShape: row.frame_shape,
    price: Number(row.price),
    mrp: Number(row.mrp),
    discountPercent: Number(row.discount_percent ?? 0),
    stockCount: Number(row.stock_count ?? 0),
    images: Array.isArray(row.images) ? row.images : [],
    colors,
    tryOn,
    description: row.description,
    features,
    isNewArrival: Boolean(row.is_new_arrival),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapOrderItem(row: OrderItemRow): OrderItemDTO {
  return {
    id: String(row.id),
    productId: row.product_id !== null ? String(row.product_id) : '',
    name: row.name,
    image: row.image,
    price: Number(row.price),
    quantity: Number(row.quantity),
    slug: row.slug,
  };
}

export function mapOrder(row: OrderRow): OrderDTO {
  return {
    id: String(row.id),
    userId: row.user_id,
    orderId: row.razorpay_order_id,
    paymentId: row.payment_id,
    shippingAddress: row.shipping_address,
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    orderStatus: row.order_status,
    paymentStatus: row.payment_status,
    webhookLog: Array.isArray(row.webhook_log) ? row.webhook_log : [],
    items: Array.isArray(row.order_items) ? row.order_items.map(mapOrderItem) : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBooking(row: BookingRow): BookingDTO {
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    address: row.address,
    date: row.date,
    timeSlot: row.time_slot,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function mapMessage(row: MessageRow): MessageDTO {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  };
}

export function mapAddress(row: AddressRow): AddressDTO {
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
  };
}

export function mapUser(profile: ProfileRow, addresses: AddressRow[] = []): UserDTO {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? undefined,
    role: profile.role,
    addresses: addresses.map(mapAddress),
    createdAt: profile.created_at,
  };
}
