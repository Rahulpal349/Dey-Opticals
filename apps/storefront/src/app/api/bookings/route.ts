import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { bookingSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!rateLimit(`booking_${ip}`, 3, 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again later.' },
        { status: 429 }
      );
    }

    const data = await request.json();
    const result = bookingSchema.safeParse(data);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        name: result.data.name,
        phone: result.data.phone,
        address: result.data.address,
        date: result.data.date,
        time_slot: result.data.timeSlot,
      })
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(
      { success: true, bookingId: String(booking.id) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
