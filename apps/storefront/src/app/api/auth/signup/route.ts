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

    const { name, email, phone, password } = result.data;
    const supabase = createClient();
    const origin = new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=/profile`,
        data: {
          name,
          phone: phone || null,
        },
      },
    });

    if (error) {
      const status = error.message.toLowerCase().includes('already') ? 400 : 400;
      return NextResponse.json({ error: error.message }, { status });
    }

    return NextResponse.json(
      {
        success: true,
        needsEmailConfirmation: !data.session,
        message: data.session
          ? 'User created successfully'
          : 'Account created! Please check your email to confirm your account before logging in.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
