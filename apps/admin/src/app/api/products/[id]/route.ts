import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

// Update a product
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await request.json();
    const updates: Record<string, unknown> = {};

    if (data.name !== undefined) updates.name = data.name;
    if (data.slug !== undefined) updates.slug = data.slug;
    if (data.brand !== undefined) updates.brand = data.brand;
    if (data.category !== undefined) updates.category = data.category;
    if (data.frameShape !== undefined) updates.frame_shape = data.frameShape;
    if (data.price !== undefined) updates.price = Number(data.price);
    if (data.mrp !== undefined) updates.mrp = Number(data.mrp);
    if (data.stockCount !== undefined) updates.stock_count = Number(data.stockCount);
    if (data.images !== undefined) updates.images = data.images;
    if (data.description !== undefined) updates.description = data.description;
    if (data.features !== undefined) updates.features = data.features;
    if (data.isNewArrival !== undefined) updates.is_new_arrival = Boolean(data.isNewArrival);

    if (data.mrp !== undefined && data.price !== undefined) {
      const price = Number(data.price);
      const mrp = Number(data.mrp);
      updates.discount_percent =
        mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
    }

    const supabase = createSupabaseAdminClient();
    const { data: updatedProduct, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', Number(params.id))
      .select('*')
      .maybeSingle();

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

// Delete a product
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createSupabaseAdminClient();
    const { data: deletedProduct, error } = await supabase
      .from('products')
      .delete()
      .eq('id', Number(params.id))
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
