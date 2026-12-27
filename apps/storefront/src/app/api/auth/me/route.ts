import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { mapUser } from '@/shared/lib/mappers';
import type { AddressRow, ProfileRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const [{ data: profile }, { data: addresses }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, name, email, phone, role, created_at, updated_at')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('addresses')
        .select('id, user_id, name, phone, address, city, state, pincode, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    const resolvedProfile: ProfileRow = profile
      ? {
          ...profile,
          role: user.app_metadata?.role === 'admin' ? 'admin' : profile.role,
        }
      : {
          id: user.id,
          name:
            (user.user_metadata?.name as string | undefined) ||
            user.email?.split('@')[0] ||
            'Customer',
          email: user.email || '',
          phone: (user.user_metadata?.phone as string | undefined) ?? null,
          role: user.app_metadata?.role === 'admin' ? 'admin' : 'customer',
          created_at: user.created_at,
          updated_at: user.updated_at || user.created_at,
        };

    const serializedUser = mapUser(
      resolvedProfile,
      (addresses as AddressRow[] | null) ?? []
    );

    return NextResponse.json({ authenticated: true, user: serializedUser });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const phone = typeof body.phone === 'string' ? body.phone.trim() : null;
    const name = typeof body.name === 'string' ? body.name.trim() : undefined;

    const updates: Record<string, string | null> = {};
    if (phone !== undefined) updates.phone = phone || null;
    if (name) updates.name = name;

    const { data: updatedProfile, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select('id, name, email, phone, role, created_at, updated_at')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const { data: addresses } = await supabase
      .from('addresses')
      .select('id, user_id, name, phone, address, city, state, pincode, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    return NextResponse.json({
      success: true,
      user: mapUser(
        updatedProfile as ProfileRow,
        (addresses as AddressRow[] | null) ?? []
      ),
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
