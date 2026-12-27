import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { adminMessageUpdateSchema } from '@/lib/validations';
import { mapMessage } from '@/shared/lib/mappers';
import type { MessageRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(
      ((data as MessageRow[] | null) ?? []).map(mapMessage)
    );
  } catch (error) {
    console.error('Error fetching admin messages:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminMessageUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: updated, error } = await supabase
      .from('messages')
      .update({ is_read: parsed.data.isRead })
      .eq('id', Number(parsed.data.id))
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: mapMessage(updated as MessageRow),
    });
  } catch (error) {
    console.error('Error updating message:', error);
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
  }
}
