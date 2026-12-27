import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { user, errorResponse } = await requireAdmin();
  if (errorResponse || !user) return errorResponse!;

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name || 'Admin',
      role: 'admin',
    },
  });
}
