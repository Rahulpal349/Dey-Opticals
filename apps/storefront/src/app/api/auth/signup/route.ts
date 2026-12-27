import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { signupSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!rateLimit(`signup_${ip}`, 5, 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const normalizedEmail = result.data.email.trim().toLowerCase();
    const cleanName = result.data.name.trim();
    const cleanPhone = result.data.phone?.trim() || null;
    const password = result.data.password;

    const rawNext = typeof body.redirect === 'string' ? body.redirect : '/profile';
    const safeNext =
      rawNext.startsWith('/') && !rawNext.startsWith('//')
        ? rawNext
        : '/profile';

    const supabase = createClient();
    const origin = new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
        data: {
          name: cleanName,
          phone: cleanPhone,
        },
      },
    });

    if (error) {
      const msg = error.message || 'Unable to create account';
      const lower = msg.toLowerCase();
      if (lower.includes('rate limit')) {
        return NextResponse.json(
          {
            error:
              'Confirmation email limit reached temporarily. Please try again in a few minutes.',
          },
          { status: 429 }
        );
      }
      const status = lower.includes('already') ? 409 : 400;
      return NextResponse.json({ error: msg }, { status });
    }

    // When email confirmation is enabled, Supabase returns an existing confirmed user
    // with an empty identities array instead of throwing an error.
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            'An account with this email already exists. Please sign in instead.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        authenticated: Boolean(data.session),
        needsEmailConfirmation: !data.session,
        email: normalizedEmail,
        message: data.session
          ? 'Account created and signed in successfully'
          : 'Account created! Please check your email to confirm your account before signing in.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
