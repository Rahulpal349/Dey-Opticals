import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  TRYON_ASSETS_BUCKET,
  MAX_TRYON_PNG_BYTES,
  buildSafeTryOnOverlayPath,
  isValidPngBuffer,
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
        { error: 'No PNG overlay file provided' },
        { status: 400 }
      );
    }

    const uploadedName =
      typeof (uploaded as { name?: unknown }).name === 'string'
        ? (uploaded as { name: string }).name
        : 'tryon-overlay.png';

    if (uploaded.size <= 0) {
      return NextResponse.json(
        { error: 'Uploaded PNG file is empty' },
        { status: 400 }
      );
    }

    if (uploaded.size > MAX_TRYON_PNG_BYTES) {
      return NextResponse.json(
        { error: 'Try-on PNG overlay must be under 2 MB' },
        { status: 400 }
      );
    }

    const mime = (uploaded.type || '').toLowerCase();
    const lowerName = uploadedName.toLowerCase();
    if (mime !== 'image/png' && !lowerName.endsWith('.png')) {
      return NextResponse.json(
        { error: 'Only transparent PNG images are supported for try-on overlays' },
        { status: 400 }
      );
    }

    const arrayBuffer = await uploaded.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!isValidPngBuffer(bytes)) {
      return NextResponse.json(
        { error: 'Invalid PNG binary signature' },
        { status: 400 }
      );
    }

    const uniqueToken = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const objectPath = buildSafeTryOnOverlayPath(uploadedName, uniqueToken);

    const supabase = createSupabaseAdminClient();
    const uploadAsset = async () =>
      supabase.storage.from(TRYON_ASSETS_BUCKET).upload(objectPath, bytes, {
        contentType: 'image/png',
        cacheControl: '31536000',
        upsert: false,
      });

    let { error: uploadError } = await uploadAsset();

    if (
      uploadError &&
      uploadError.message?.toLowerCase().includes('not found')
    ) {
      await supabase.storage.createBucket(TRYON_ASSETS_BUCKET, {
        public: true,
        fileSizeLimit: MAX_TRYON_PNG_BYTES,
        allowedMimeTypes: ['image/png'],
      });
      const retry = await uploadAsset();
      uploadError = retry.error;
    }

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage
      .from(TRYON_ASSETS_BUCKET)
      .getPublicUrl(objectPath);

    return NextResponse.json(
      {
        url: publicUrlData.publicUrl,
        path: objectPath,
        size: bytes.byteLength,
        contentType: 'image/png',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error uploading try-on overlay:', error);
    return NextResponse.json(
      { error: 'Failed to upload try-on overlay' },
      { status: 500 }
    );
  }
}
