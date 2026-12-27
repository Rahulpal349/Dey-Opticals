import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  PRODUCT_IMAGE_BUCKET,
  SERVER_WEBP_MAX_BYTES,
  buildSafeProductImagePath,
  isValidWebpBuffer,
} from '@/lib/storage-validation';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const uploaded = formData.get('file');

    if (
      !uploaded ||
      typeof uploaded === 'string' ||
      typeof uploaded.arrayBuffer !== 'function'
    ) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    const uploadedName =
      typeof (uploaded as { name?: unknown }).name === 'string'
        ? (uploaded as { name: string }).name
        : 'product-image.webp';

    if (uploaded.size <= 0) {
      return NextResponse.json(
        { error: 'Uploaded image file is empty' },
        { status: 400 }
      );
    }

    if (uploaded.size > SERVER_WEBP_MAX_BYTES) {
      return NextResponse.json(
        { error: 'WebP image must be under 150 KB' },
        { status: 400 }
      );
    }

    const mime = (uploaded.type || '').toLowerCase();
    const lowerName = uploadedName.toLowerCase();
    if (mime !== 'image/webp' && !lowerName.endsWith('.webp')) {
      return NextResponse.json(
        { error: 'Only WebP images are accepted by the upload endpoint' },
        { status: 400 }
      );
    }

    const arrayBuffer = await uploaded.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!isValidWebpBuffer(bytes)) {
      return NextResponse.json(
        { error: 'Invalid WebP file signature' },
        { status: 400 }
      );
    }

    const uniqueToken = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const objectPath = buildSafeProductImagePath(uploadedName, uniqueToken);

    const supabase = createSupabaseAdminClient();
    const uploadPayload = async () =>
      supabase.storage.from(PRODUCT_IMAGE_BUCKET).upload(objectPath, bytes, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });

    let { error: uploadError } = await uploadPayload();

    if (
      uploadError &&
      uploadError.message?.toLowerCase().includes('not found')
    ) {
      await supabase.storage.createBucket(PRODUCT_IMAGE_BUCKET, {
        public: true,
        fileSizeLimit: SERVER_WEBP_MAX_BYTES,
        allowedMimeTypes: ['image/webp'],
      });
      const retry = await uploadPayload();
      uploadError = retry.error;
    }

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage
      .from(PRODUCT_IMAGE_BUCKET)
      .getPublicUrl(objectPath);

    return NextResponse.json(
      {
        url: publicUrlData.publicUrl,
        path: objectPath,
        size: bytes.byteLength,
        contentType: 'image/webp',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error uploading product image:', error);
    return NextResponse.json(
      { error: 'Failed to upload product image' },
      { status: 500 }
    );
  }
}
