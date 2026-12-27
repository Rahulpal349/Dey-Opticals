import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const supabase = createSupabaseAdminClient();
    const [
      { data: profiles, error: profilesErr },
      { data: orders, error: ordersErr },
      { data: authList },
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, name, email, phone, role, created_at')
        .order('created_at', { ascending: false }),
      supabase.from('orders').select('user_id, total, order_status'),
      supabase.auth.admin.listUsers({ perPage: 1000 }),
    ]);

    if (profilesErr) throw profilesErr;
    if (ordersErr) throw ordersErr;

    const authRoles = new Map<string, string>();
    for (const u of authList?.users ?? []) {
      if (u.app_metadata?.role === 'admin') {
        authRoles.set(u.id, 'admin');
      }
    }

    const orderStats = new Map<string, { count: number; totalSpent: number }>();
    for (const o of orders ?? []) {
      if (!o.user_id) continue;
      const existing = orderStats.get(o.user_id) ?? { count: 0, totalSpent: 0 };
      existing.count += 1;
      if (o.order_status !== 'cancelled') {
        existing.totalSpent += Number(o.total ?? 0);
      }
      orderStats.set(o.user_id, existing);
    }

    const result = (profiles ?? []).map((p) => {
      const stats = orderStats.get(p.id) ?? { count: 0, totalSpent: 0 };
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        phone: p.phone,
        role: authRoles.get(p.id) ?? p.role,
        createdAt: p.created_at,
        ordersCount: stats.count,
        totalSpent: stats.totalSpent,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching admin customers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    );
  }
}
