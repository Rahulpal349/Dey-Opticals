import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { mapOrder } from '@/shared/lib/mappers';
import type { OrderRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { orderStatus } = await request.json();

    if (!orderStatus) {
      return NextResponse.json(
        { error: 'orderStatus is required' },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: updatedOrder, error } = await supabase
      .from('orders')
      .update({ order_status: orderStatus })
      .eq('id', Number(params.id))
      .select('*, order_items(*)')
      .maybeSingle();

    if (error) throw error;

    if (!updatedOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order: mapOrder(updatedOrder as OrderRow),
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
