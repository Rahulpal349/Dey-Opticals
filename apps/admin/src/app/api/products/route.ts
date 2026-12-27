import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

// Fetch all products (admin view)
export async function GET(request: Request) {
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

// Create a new product
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.name || !data.price || !data.mrp || !data.category) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const slug =
      data.slug ||
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const price = Number(data.price);
    const mrp = Number(data.mrp);
    const discountPercent =
      mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

    const supabase = createSupabaseAdminClient();
    const { data: newProduct, error } = await supabase
      .from('products')
      .insert({
        name: data.name,
        slug,
        brand: data.brand || 'Dey Opticals',
        category: data.category,
        frame_shape: data.frameShape || 'rectangle',
        price,
        mrp,
        discount_percent: discountPercent,
        stock_count: Number(data.stockCount ?? 0),
        images: Array.isArray(data.images) ? data.images : [],
        description: data.description || '',
        features: Array.isArray(data.features) ? data.features : [],
        is_new_arrival: Boolean(data.isNewArrival ?? false),
      })
      .select('*')
      .single();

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
