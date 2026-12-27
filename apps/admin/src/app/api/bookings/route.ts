import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { adminBookingUpdateSchema } from '@/lib/validations';
import { mapBooking } from '@/shared/lib/mappers';
import type { BookingRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(
      ((data as BookingRow[] | null) ?? []).map(mapBooking)
    );
  } catch (error) {
    console.error('Error fetching admin bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminBookingUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: updatedBooking, error } = await supabase
      .from('bookings')
      .update({ status: parsed.data.status })
      .eq('id', Number(parsed.data.id))
      .select('*')
      .maybeSingle();

    if (error) throw error;

    if (!updatedBooking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      booking: mapBooking(updatedBooking as BookingRow),
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}
