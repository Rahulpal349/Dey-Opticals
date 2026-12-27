import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { contactSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!rateLimit(`message_${ip}`, 3, 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again later.' },
        { status: 429 }
      );
    }

    const data = await request.json();
    const result = contactSchema.safeParse(data);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();
    const { data: newMessage, error } = await supabase
      .from('messages')
      .insert({
        name: result.data.name,
        email: result.data.email,
        message: result.data.message,
      })
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(
      { success: true, messageId: String(newMessage.id) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json({ error: 'Failed to save message' }, { status: 500 });
  }
}
