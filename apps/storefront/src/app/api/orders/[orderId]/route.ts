import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapOrder } from '@/shared/lib/mappers';
import type { OrderRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { orderId: string } }
) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const numericId = Number(params.orderId);
    let query = supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id);

    if (Number.isInteger(numericId) && numericId > 0) {
      query = query.eq('id', numericId);
    } else {
      query = query.eq('razorpay_order_id', params.orderId);
    }

    const { data: order, error } = await query.maybeSingle();

    if (error) {
      throw error;
    }

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(mapOrder(order as OrderRow));
  } catch (error) {
    console.error('Error fetching order details:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}
