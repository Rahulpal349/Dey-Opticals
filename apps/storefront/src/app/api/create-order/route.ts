import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createOrderSchema } from '@/lib/validations';
import { computeValidatedOrder, type CatalogProductForOrder } from '@/shared/lib/pricing';
import { rateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    if (!rateLimit(`create_order_${ip}`, 10, 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again shortly.' },
        { status: 429 }
      );
    }

    const supabaseUser = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabaseUser.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Please sign in before placing an order.' },
        { status: 401 }
      );
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: 'Razorpay keys are not configured in .env.local' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const productIds = Array.from(
      new Set(
        parsed.data.items
          .map((i) => Number(i.productId))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    );

    if (productIds.length === 0) {
      return NextResponse.json({ error: 'Invalid product IDs' }, { status: 400 });
    }

    const adminClient = createSupabaseAdminClient();
    const { data: catalogProducts, error: dbError } = await adminClient
      .from('products')
      .select('id, name, slug, price, stock_count, images')
      .in('id', productIds);

    if (dbError) {
      throw dbError;
    }

    let computed;
    try {
      computed = computeValidatedOrder(
        parsed.data.items,
        (catalogProducts as CatalogProductForOrder[] | null) ?? []
      );
    } catch (pricingErr: unknown) {
      return NextResponse.json(
        {
          error:
            pricingErr instanceof Error ? pricingErr.message : 'Invalid cart items',
        },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(computed.total * 100),
      currency: 'INR',
      receipt: `receipt_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        userId: user.id,
        expectedTotalInr: String(computed.total),
      },
    });

    return NextResponse.json({
      ...order,
      subtotal: computed.subtotal,
      shipping: computed.shipping,
      total: computed.total,
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
