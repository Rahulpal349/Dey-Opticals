import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { mapUser } from '@/shared/lib/mappers';
import type { AddressRow, ProfileRow } from '@/shared/types/database';

const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80)
    .optional(),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone must be a valid 10-digit number')
    .optional()
    .or(z.literal('')),
});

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

    const raw = await request.json();
    const parsed = profileUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const fallbackName =
      (user.user_metadata?.name as string | undefined)?.trim() ||
      user.email?.split('@')[0] ||
      'Customer';

    const payload: {
      id: string;
      email: string;
      name?: string;
      phone?: string | null;
    } = {
      id: user.id,
      email: user.email || '',
    };

    if (parsed.data.name !== undefined) {
      payload.name = parsed.data.name;
    } else {
      payload.name = fallbackName;
    }

    if (parsed.data.phone !== undefined) {
      payload.phone = parsed.data.phone || null;
    }

    const { data: updatedProfile, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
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
