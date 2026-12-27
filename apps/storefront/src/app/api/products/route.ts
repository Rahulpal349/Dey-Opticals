import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const supabase = createPublicClient();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const shape = searchParams.get('shape');
    const offer = searchParams.get('offer');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort');

    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' });

    if (category) {
      const categories = category.split(',').filter(Boolean);
      if (categories.length > 0) {
        query = query.in('category', categories);
      }
    }

    if (shape) {
      const shapes = shape.split(',').filter(Boolean);
      if (shapes.length > 0) {
        query = query.in('frame_shape', shapes);
      }
    }

    if (offer === 'true') {
      query = query.gt('discount_percent', 0);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (sort === 'price_asc') {
      query = query.order('price', { ascending: true });
    } else if (sort === 'price_desc') {
      query = query.order('price', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data, count, error } = await query.range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;
    const products = ((data as ProductRow[] | null) ?? []).map(mapProduct);

    return NextResponse.json({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}
