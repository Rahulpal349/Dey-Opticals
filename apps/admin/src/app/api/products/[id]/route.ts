import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { adminProductUpdateSchema } from '@/lib/validations';
import {
  encodeFeaturesWithMetaFallback,
  isMissingColorsColumnError,
  mapProduct,
  normalizeTryOnConfig,
  splitFeaturesAndMeta,
} from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const productId = Number(params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    const raw = await request.json();
    const parsed = adminProductUpdateSchema.safeParse({
      ...raw,
      ...(raw.price !== undefined ? { price: Number(raw.price) } : {}),
      ...(raw.mrp !== undefined ? { mrp: Number(raw.mrp) } : {}),
      ...(raw.stockCount !== undefined ? { stockCount: Number(raw.stockCount) } : {}),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updates: Record<string, unknown> = {};

    if (data.name !== undefined) updates.name = data.name;
    if (data.slug !== undefined) updates.slug = data.slug;
    if (data.brand !== undefined) updates.brand = data.brand;
    if (data.category !== undefined) updates.category = data.category;
    if (data.frameShape !== undefined) updates.frame_shape = data.frameShape;
    if (data.price !== undefined) updates.price = data.price;
    if (data.mrp !== undefined) updates.mrp = data.mrp;
    if (data.stockCount !== undefined) updates.stock_count = data.stockCount;
    if (data.images !== undefined) updates.images = data.images;
    if (data.colors !== undefined) updates.colors = data.colors;
    if (data.tryOn !== undefined) {
      const normalizedTryOn = normalizeTryOnConfig(data.tryOn);
      updates.tryon_enabled = normalizedTryOn.enabled;
      updates.tryon_overlay_url = normalizedTryOn.overlayUrl;
      updates.tryon_aspect_ratio = normalizedTryOn.aspectRatio;
      updates.tryon_scale_factor = normalizedTryOn.scaleFactor;
      updates.tryon_offset_x = normalizedTryOn.offsetX;
      updates.tryon_offset_y = normalizedTryOn.offsetY;
      updates.tryon_color_variants = normalizedTryOn.colorVariants;
    }
    if (data.description !== undefined) updates.description = data.description;
    if (data.features !== undefined) updates.features = data.features;
    if (data.isNewArrival !== undefined) updates.is_new_arrival = data.isNewArrival;

    if (data.mrp !== undefined && data.price !== undefined) {
      updates.discount_percent =
        data.mrp > data.price
          ? Math.round(((data.mrp - data.price) / data.mrp) * 100)
          : 0;
    }

    const supabase = createSupabaseAdminClient();
    let { data: updatedProduct, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId)
      .select('*')
      .maybeSingle();

    if (error && isMissingColorsColumnError(error)) {
      const fallbackUpdates: Record<string, unknown> = { ...updates };
      delete fallbackUpdates.colors;
      delete fallbackUpdates.tryon_enabled;
      delete fallbackUpdates.tryon_overlay_url;
      delete fallbackUpdates.tryon_aspect_ratio;
      delete fallbackUpdates.tryon_scale_factor;
      delete fallbackUpdates.tryon_offset_x;
      delete fallbackUpdates.tryon_offset_y;
      delete fallbackUpdates.tryon_color_variants;

      if (
        data.colors !== undefined ||
        data.features !== undefined ||
        data.tryOn !== undefined
      ) {
        let baseFeatures = data.features;
        let baseColors = data.colors;
        let baseTryOn = data.tryOn
          ? normalizeTryOnConfig(data.tryOn)
          : undefined;

        if (
          baseFeatures === undefined ||
          baseColors === undefined ||
          baseTryOn === undefined
        ) {
          const { data: existing } = await supabase
            .from('products')
            .select('features')
            .eq('id', productId)
            .maybeSingle();
          const parsedExisting = splitFeaturesAndMeta(existing?.features);
          if (baseFeatures === undefined) baseFeatures = parsedExisting.features;
          if (baseColors === undefined) baseColors = parsedExisting.colors;
          if (baseTryOn === undefined) baseTryOn = parsedExisting.tryOn;
        }

        fallbackUpdates.features = encodeFeaturesWithMetaFallback(
          baseFeatures,
          baseColors,
          baseTryOn
        );
      }

      const retry = await supabase
        .from('products')
        .update(fallbackUpdates)
        .eq('id', productId)
        .select('*')
        .maybeSingle();
      updatedProduct = retry.data;
      error = retry.error;
    }

    if (error) throw error;

    if (!updatedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      product: mapProduct(updatedProduct as ProductRow),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const productId = Number(params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    const { data: deletedProduct, error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)
      .select('id')
      .maybeSingle();

    if (error) throw error;

    if (!deletedProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
