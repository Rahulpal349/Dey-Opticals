import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { adminProductSchema } from '@/lib/validations';
import {
  DEFAULT_TRYON_CONFIG,
  encodeFeaturesWithMetaFallback,
  isMissingColorsColumnError,
  mapProduct,
  normalizeTryOnConfig,
} from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const supabase = createSupabaseAdminClient();
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(
      ((data as ProductRow[] | null) ?? []).map(mapProduct)
    );
  } catch (error) {
    console.error('Error fetching admin products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminProductSchema.safeParse({
      ...raw,
      price: Number(raw.price),
      mrp: Number(raw.mrp),
      stockCount: Number(raw.stockCount),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug =
      data.slug?.trim() ||
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const discountPercent =
      data.mrp > data.price
        ? Math.round(((data.mrp - data.price) / data.mrp) * 100)
        : 0;

    const tryOnConfig = data.tryOn
      ? normalizeTryOnConfig(data.tryOn)
      : DEFAULT_TRYON_CONFIG;

    const basePayload = {
      name: data.name,
      slug,
      brand: data.brand,
      category: data.category,
      frame_shape: data.frameShape,
      price: data.price,
      mrp: data.mrp,
      discount_percent: discountPercent,
      stock_count: data.stockCount,
      images: data.images,
      description: data.description,
      is_new_arrival: data.isNewArrival,
    };

    const supabase = createSupabaseAdminClient();
    let { data: newProduct, error } = await supabase
      .from('products')
      .insert({
        ...basePayload,
        colors: data.colors,
        tryon_enabled: tryOnConfig.enabled,
        tryon_overlay_url: tryOnConfig.overlayUrl,
        tryon_aspect_ratio: tryOnConfig.aspectRatio,
        tryon_scale_factor: tryOnConfig.scaleFactor,
        tryon_offset_x: tryOnConfig.offsetX,
        tryon_offset_y: tryOnConfig.offsetY,
        tryon_color_variants: tryOnConfig.colorVariants,
        features: data.features,
      })
      .select('*')
      .single();

    if (error && isMissingColorsColumnError(error)) {
      const retry = await supabase
        .from('products')
        .insert({
          ...basePayload,
          features: encodeFeaturesWithMetaFallback(
            data.features,
            data.colors,
            tryOnConfig
          ),
        })
        .select('*')
        .single();
      newProduct = retry.data;
      error = retry.error;
    }

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'A product with this slug already exists' },
          { status: 400 }
        );
      }
      throw error;
    }

    return NextResponse.json(
      { success: true, product: mapProduct(newProduct as ProductRow) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
