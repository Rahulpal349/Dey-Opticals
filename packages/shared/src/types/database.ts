export type ProductCategory =
  | 'eyeglasses'
  | 'sunglasses'
  | 'contact-lenses'
  | 'kids-glasses'
  | 'computer-glasses'
  | 'reading-glasses'
  | 'sports-glasses';

export type FrameShape =
  | 'rectangle'
  | 'cat-eye'
  | 'aviator'
  | 'geometric'
  | 'round'
  | 'clubmaster'
  | 'square';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'captured' | 'failed' | 'refunded';
export type BookingTimeSlot = 'Morning' | 'Afternoon' | 'Evening';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type UserRole = 'customer' | 'admin';

export interface TryOnColorVariant {
  color: string;
  overlayUrl: string;
}

export interface ProductTryOnConfig {
  enabled: boolean;
  overlayUrl: string | null;
  aspectRatio: number;
  scaleFactor: number;
  offsetX: number;
  offsetY: number;
  colorVariants: TryOnColorVariant[];
}

export interface ProductRow {
  id: number;
  name: string;
  slug: string;
  brand: string;
  category: ProductCategory;
  frame_shape: FrameShape;
  price: number | string;
  mrp: number | string;
  discount_percent: number;
  stock_count: number;
  images: string[];
  colors?: string[];
  tryon_enabled?: boolean;
  tryon_overlay_url?: string | null;
  tryon_aspect_ratio?: number | string | null;
  tryon_scale_factor?: number | string | null;
  tryon_offset_x?: number | string | null;
  tryon_offset_y?: number | string | null;
  tryon_color_variants?: TryOnColorVariant[] | null;
  description: string;
  features: string[];
  is_new_arrival: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: ProductCategory;
  frameShape: FrameShape;
  price: number;
  mrp: number;
  discountPercent: number;
  stockCount: number;
  images: string[];
  colors: string[];
  tryOn: ProductTryOnConfig;
  description: string;
  features: string[];
  isNewArrival: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number | null;
  name: string;
  image: string;
  price: number | string;
  quantity: number;
  slug: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  slug: string;
}

export interface OrderRow {
  id: number;
  user_id: string | null;
  razorpay_order_id: string;
  payment_id: string | null;
  shipping_address: ShippingAddress;
  subtotal: number | string;
  total: number | string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  webhook_log: unknown[];
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRow[];
}

export interface OrderDTO {
  id: string;
  userId?: string | null;
  orderId: string;
  paymentId?: string | null;
  shippingAddress: ShippingAddress;
  subtotal: number;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  webhookLog: unknown[];
  items: OrderItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface BookingRow {
  id: number;
  name: string;
  phone: string;
  address: string;
  date: string;
  time_slot: BookingTimeSlot;
  status: BookingStatus;
  created_at: string;
}

export interface BookingDTO {
  id: string;
  name: string;
  phone: string;
  address: string;
  date: string;
  timeSlot: BookingTimeSlot;
  status: BookingStatus;
  createdAt: string;
}

export interface MessageRow {
  id: number;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface MessageDTO {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AddressRow {
  id: number;
  user_id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  created_at: string;
}

export interface AddressDTO {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ProfileRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  addresses: AddressDTO[];
  createdAt: string;
}
