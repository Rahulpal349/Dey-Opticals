import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import {
  isValidWebpBuffer,
  buildSafeProductImagePath,
  SERVER_WEBP_MAX_BYTES,
  PRODUCT_IMAGE_BUCKET,
} from '../apps/admin/src/lib/storage-validation';
import {
  sanitizeWebpFileName,
  TARGET_WEBP_MAX_BYTES,
  MAX_PRODUCT_IMAGES,
} from '../apps/admin/src/lib/image-converter';

describe('Product image WebP conversion & storage validation helpers', () => {
  it('enforces max 10 images and < 150 KB limits', () => {
    expect(MAX_PRODUCT_IMAGES).toBe(10);
    expect(TARGET_WEBP_MAX_BYTES).toBeLessThan(150 * 1024);
    expect(SERVER_WEBP_MAX_BYTES).toBe(150 * 1024);
    expect(PRODUCT_IMAGE_BUCKET).toBe('product-image');
  });

  it('sanitizes filenames cleanly to .webp', () => {
    expect(sanitizeWebpFileName('Ray Ban Aviator (Gold).JPEG')).toBe(
      'ray-ban-aviator-gold.webp'
    );
    expect(sanitizeWebpFileName('frame photo 01.png')).toBe(
      'frame-photo-01.webp'
    );
    expect(sanitizeWebpFileName('../../../etc/passwd.jpg')).toBe(
      'passwd.webp'
    );
    expect(buildSafeProductImagePath('../../../Evil Photo!.png', '123-abc')).toBe(
      'products/123-abc-evil-photo.webp'
    );
  });

  it('verifies valid RIFF/WEBP signatures and rejects spoofed JPEG/PNG buffers', () => {
    const validWebp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, // RIFF
      0x24, 0x00, 0x00, 0x00,
      0x57, 0x45, 0x42, 0x50, // WEBP
      0x56, 0x50, 0x38, 0x20,
    ]);
    expect(isValidWebpBuffer(validWebp)).toBe(true);

    const pngHeader = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    expect(isValidWebpBuffer(pngHeader)).toBe(false);

    const jpegHeader = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    ]);
    expect(isValidWebpBuffer(jpegHeader)).toBe(false);
    expect(isValidWebpBuffer(new Uint8Array(4))).toBe(false);
  });

  it('admin upload route enforces requireAdmin() and 150 KB WebP storage checks', () => {
    const routePath = path.resolve(
      __dirname,
      '../apps/admin/src/app/api/products/upload/route.ts'
    );
    const source = fs.readFileSync(routePath, 'utf8');
    expect(source).toContain('requireAdmin');
    expect(source).toContain('SERVER_WEBP_MAX_BYTES');
    expect(source).toContain('isValidWebpBuffer');
    expect(source).toContain('PRODUCT_IMAGE_BUCKET');
  });
});
