import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { adminOrderStatusSchema } from '@/lib/validations';
import { mapOrder } from '@/shared/lib/mappers';
import type { OrderRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const orderId = Number(params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    const raw = await request.json();
    const parsed = adminOrderStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: updatedOrder, error } = await supabase
      .from('orders')
      .update({ order_status: parsed.data.orderStatus })
      .eq('id', orderId)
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
