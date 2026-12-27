import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const resendSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  redirect: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!rateLimit(`resend_${ip}`, 3, 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many confirmation requests. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = resendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const rawNext = parsed.data.redirect || '/profile';
    const safeNext =
      rawNext.startsWith('/') && !rawNext.startsWith('//')
        ? rawNext
        : '/profile';

    const origin = new URL(request.url).origin;
    const supabase = createClient();

    await supabase.auth.resend({
      type: 'signup',
      email: normalizedEmail,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        'If an unverified account exists for this email, a fresh verification link has been sent.',
    });
  } catch (error) {
    console.error('Resend confirmation error:', error);
    return NextResponse.json(
      { error: 'Failed to resend confirmation email' },
      { status: 500 }
    );
  }
}
