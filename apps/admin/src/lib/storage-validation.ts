export const PRODUCT_IMAGE_BUCKET = 'product-image';
export const SERVER_WEBP_MAX_BYTES = 150 * 1024; // 153,600 bytes (150 KiB)

export const TRYON_ASSETS_BUCKET = 'tryon-assets';
export const MAX_TRYON_PNG_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Verifies WebP container signature: bytes 0..3 == "RIFF" and bytes 8..11 == "WEBP".
 */
export function isValidWebpBuffer(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 12) return false;
  return (
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

/**
 * Verifies PNG signature: 89 50 4E 47 0D 0A 1A 0A.
 */
export function isValidPngBuffer(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 8) return false;
  return (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function sanitizeImageSlug(originalName: string, fallback: string): string {
  const baseName = (originalName || fallback).split(/[/\\]/).pop() || '';
  const withoutExt = baseName.replace(/\.[^.]+$/, '');
  const safeBase = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 48);
  return safeBase || fallback;
}

export function sanitizeWebpFileName(originalName: string): string {
  return `${sanitizeImageSlug(originalName, 'product-image')}.webp`;
}

export function sanitizePngFileName(originalName: string): string {
  return `${sanitizeImageSlug(originalName, 'tryon-overlay')}.png`;
}

export function buildSafeProductImagePath(
  originalName: string,
  uniqueToken: string
): string {
  return `products/${uniqueToken}-${sanitizeWebpFileName(originalName)}`;
}

export function buildSafeTryOnOverlayPath(
  originalName: string,
  uniqueToken: string
): string {
  return `overlays/${uniqueToken}-${sanitizePngFileName(originalName)}`;
}
