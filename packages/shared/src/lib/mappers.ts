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
  ProfileRow,
  UserDTO,
} from '../types/database';

export function mapProduct(row: ProductRow): ProductDTO {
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
    description: row.description,
    features: Array.isArray(row.features) ? row.features : [],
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
