export const PRODUCT_IMAGE_BUCKET = 'product-image';
export const SERVER_WEBP_MAX_BYTES = 150 * 1024; // 153,600 bytes (150 KiB)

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

export function sanitizeWebpFileName(originalName: string): string {
  const baseName = (originalName || 'product-image').split(/[/\\]/).pop() || '';
  const withoutExt = baseName.replace(/\.[^.]+$/, '');
  const safeBase = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 48);

  return `${safeBase || 'product-image'}.webp`;
}

export function buildSafeProductImagePath(
  originalName: string,
  uniqueToken: string
): string {
  return `products/${uniqueToken}-${sanitizeWebpFileName(originalName)}`;
}
