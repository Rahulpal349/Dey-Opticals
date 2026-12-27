import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const supabase = createSupabaseAdminClient();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      { count: totalOrders, error: ordersCountError },
      { count: totalProducts, error: productsCountError },
      { count: pendingOrdersCount, error: pendingCountError },
      { data: nonCancelledOrders, error: revenueError },
      { data: recentOrders, error: recentError },
    ] = await Promise.all([
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('order_status', 'pending'),
      supabase.from('orders').select('total').neq('order_status', 'cancelled'),
      supabase
        .from('orders')
        .select('created_at')
        .gte('created_at', thirtyDaysAgo.toISOString()),
    ]);

    if (
      ordersCountError ||
      productsCountError ||
      pendingCountError ||
      revenueError ||
      recentError
    ) {
      throw (
        ordersCountError ||
        productsCountError ||
        pendingCountError ||
        revenueError ||
        recentError
      );
    }

    const totalRevenue = (nonCancelledOrders ?? []).reduce(
      (sum, o) => sum + Number(o.total ?? 0),
      0
    );

    const countsByDate = new Map<string, number>();
    for (const order of recentOrders ?? []) {
      const dateStr = new Date(order.created_at).toISOString().split('T')[0];
      countsByDate.set(dateStr, (countsByDate.get(dateStr) ?? 0) + 1);
    }

    const chartLabels: string[] = [];
    const chartData: number[] = [];

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      chartLabels.push(
        d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
      );
      chartData.push(countsByDate.get(dateStr) ?? 0);
    }

    return NextResponse.json({
      summary: {
        totalOrders: totalOrders ?? 0,
        totalRevenue,
        totalProducts: totalProducts ?? 0,
        pendingOrdersCount: pendingOrdersCount ?? 0,
      },
      chart: {
        labels: chartLabels,
        data: chartData,
      },
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin stats' },
      { status: 500 }
    );
  }
}
