import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const supabase = createPublicClient();
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', params.slug)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const { data: related, error: relatedError } = await supabase
      .from('products')
      .select('*')
      .eq('category', product.category)
      .neq('id', product.id)
      .limit(4);

    if (relatedError) {
      throw relatedError;
    }

    return NextResponse.json({
      product: mapProduct(product as ProductRow),
      relatedProducts: ((related as ProductRow[] | null) ?? []).map(mapProduct),
    });
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}
