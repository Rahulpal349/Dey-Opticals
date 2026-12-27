import type { ProductDTO } from '@/shared/types/database';

export type TryOnMode = 'choose' | 'camera' | 'photo';

export type FaceDetectionStatus =
  | 'initializing'
  | 'ready'
  | 'no_face'
  | 'multiple_faces'
  | 'out_of_bounds'
  | 'too_far'
  | 'low_light'
  | 'error';

export interface Point2D {
  x: number;
  y: number;
}

export interface NormalizedLandmarkPoint {
  x: number;
  y: number;
  z?: number;
}

export interface TryOnPoseConfig {
  aspectRatio: number;
  scaleFactor: number;
  offsetX: number;
  offsetY: number;
}

export interface EyewearPose {
  leftEye: Point2D;
  rightEye: Point2D;
  midpoint: Point2D;
  center: Point2D;
  eyeDistance: number;
  angleRad: number;
  frameWidth: number;
  frameHeight: number;
}

export interface TryOnProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  thumbnail: string;
  stockCount: number;
  colors: string[];
  tryOnEnabled: boolean;
  overlayUrl: string | null;
  aspectRatio: number;
  scaleFactor: number;
  offsetX: number;
  offsetY: number;
  colorVariants: Array<{ color: string; overlayUrl: string }>;
}

export function isProductTryOnEligible(
  product?: Partial<ProductDTO> | Partial<TryOnProduct> | null
): boolean {
  if (!product) return false;
  if ('tryOn' in product && product.tryOn) {
    return Boolean(product.tryOn.enabled && product.tryOn.overlayUrl);
  }
  if ('tryOnEnabled' in product) {
    return Boolean(product.tryOnEnabled && product.overlayUrl);
  }
  return false;
}

export function toTryOnProduct(product: ProductDTO): TryOnProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    price: product.price,
    mrp: product.mrp,
    thumbnail: product.images?.[0] || '/banner1.jpg',
    stockCount: product.stockCount ?? 0,
    colors: product.colors ?? [],
    tryOnEnabled: Boolean(product.tryOn?.enabled && product.tryOn?.overlayUrl),
    overlayUrl: product.tryOn?.overlayUrl ?? null,
    aspectRatio: product.tryOn?.aspectRatio ?? 2.4,
    scaleFactor: product.tryOn?.scaleFactor ?? 2.15,
    offsetX: product.tryOn?.offsetX ?? 0,
    offsetY: product.tryOn?.offsetY ?? 0,
    colorVariants: product.tryOn?.colorVariants ?? [],
  };
}
