import {
  SERVER_WEBP_MAX_BYTES,
  sanitizeWebpFileName,
} from './storage-validation';

export const MAX_PRODUCT_IMAGES = 10;

// Target 148,000 bytes so converted WebP files are guaranteed under 150 KB in both
// decimal (150,000 B) and binary (153,600 B = 150 KiB) size representations.
export const TARGET_WEBP_MAX_BYTES = 148_000;
export { SERVER_WEBP_MAX_BYTES, sanitizeWebpFileName };
export const MAX_RAW_INPUT_BYTES = 25 * 1024 * 1024;

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

export interface ConvertedWebpResult {
  file: File;
  originalSize: number;
  convertedSize: number;
  width: number;
  height: number;
}

export function isSupportedProductImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (ACCEPTED_MIME_TYPES.has(mime)) {
    return true;
  }
  const lowerName = (file.name || '').toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
}

export function formatFileSizeKb(bytes: number): string {
  const kb = bytes / 1024;
  return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
}

async function loadImageSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to decode "${file.name}".`));
      image.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

async function encodeCanvasToWebp(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), 'image/webp', quality);
  });

  if (!blob) {
    throw new Error('Failed to encode WebP image.');
  }
  if (blob.type !== 'image/webp') {
    throw new Error(
      'This browser cannot encode WebP images. Please use Chrome, Edge, Firefox, or Safari 14+.'
    );
  }
  return blob;
}

function renderToCanvas(
  source: ImageBitmap | HTMLImageElement,
  targetWidth: number,
  targetHeight: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }
  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  return canvas;
}

/**
 * Converts a JPEG, JPG, PNG, or WebP image into a WebP File strictly <= maxBytes (default 148 KB).
 * Searches for the highest visual quality at native/capped dimensions, downscaling only if needed.
 */
export async function convertImageToWebpUnder150Kb(
  file: File,
  maxBytes: number = TARGET_WEBP_MAX_BYTES
): Promise<ConvertedWebpResult> {
  if (!isSupportedProductImageFile(file)) {
    throw new Error(`"${file.name}" is not a JPEG, JPG, PNG, or WebP image.`);
  }
  if (file.size <= 0) {
    throw new Error(`"${file.name}" is empty.`);
  }
  if (file.size > MAX_RAW_INPUT_BYTES) {
    throw new Error(`"${file.name}" exceeds the 25 MB upload input limit.`);
  }

  const { source, width, height, cleanup } = await loadImageSource(file);
  try {
    if (width <= 0 || height <= 0) {
      throw new Error(`"${file.name}" has invalid image dimensions.`);
    }

    const webpFileName = sanitizeWebpFileName(file.name);
    if (file.type.toLowerCase() === 'image/webp' && file.size <= maxBytes) {
      const normalized = new File([file], webpFileName, {
        type: 'image/webp',
        lastModified: Date.now(),
      });
      return {
        file: normalized,
        originalSize: file.size,
        convertedSize: normalized.size,
        width,
        height,
      };
    }

    const initialMaxSide = Math.min(1600, Math.max(width, height));
    const baseScale = initialMaxSide / Math.max(width, height);
    let currentWidth = Math.max(1, Math.round(width * baseScale));
    let currentHeight = Math.max(1, Math.round(height * baseScale));

    for (let step = 0; step < 7; step++) {
      const canvas = renderToCanvas(source, currentWidth, currentHeight);

      // Fast path: high visual quality WebP
      const highBlob = await encodeCanvasToWebp(canvas, 0.86);
      if (highBlob.size <= maxBytes) {
        const convertedFile = new File([highBlob], webpFileName, {
          type: 'image/webp',
          lastModified: Date.now(),
        });
        return {
          file: convertedFile,
          originalSize: file.size,
          convertedSize: convertedFile.size,
          width: currentWidth,
          height: currentHeight,
        };
      }

      // Binary search quality between 0.30 and 0.84 for highest quality under budget
      let low = 0.3;
      let high = 0.84;
      let bestBlob: Blob | null = null;

      for (let i = 0; i < 6; i++) {
        const mid = Number(((low + high) / 2).toFixed(3));
        const candidate = await encodeCanvasToWebp(canvas, mid);
        if (candidate.size <= maxBytes) {
          bestBlob = candidate;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (bestBlob) {
        const convertedFile = new File([bestBlob], webpFileName, {
          type: 'image/webp',
          lastModified: Date.now(),
        });
        return {
          file: convertedFile,
          originalSize: file.size,
          convertedSize: convertedFile.size,
          width: currentWidth,
          height: currentHeight,
        };
      }

      const nextLongest = Math.round(Math.max(currentWidth, currentHeight) * 0.78);
      if (nextLongest < 320) {
        // Final low-quality fallback before giving up
        const minBlob = await encodeCanvasToWebp(canvas, 0.18);
        if (minBlob.size <= maxBytes) {
          const convertedFile = new File([minBlob], webpFileName, {
            type: 'image/webp',
            lastModified: Date.now(),
          });
          return {
            file: convertedFile,
            originalSize: file.size,
            convertedSize: convertedFile.size,
            width: currentWidth,
            height: currentHeight,
          };
        }
        break;
      }

      const stepScale = nextLongest / Math.max(width, height);
      currentWidth = Math.max(1, Math.round(width * stepScale));
      currentHeight = Math.max(1, Math.round(height * stepScale));
    }

    throw new Error(`Could not compress "${file.name}" under 150 KB as WebP.`);
  } finally {
    cleanup();
  }
}
