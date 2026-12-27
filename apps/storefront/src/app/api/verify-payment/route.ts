import { NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { verifyPaymentSchema } from '@/lib/validations';
import { computeValidatedOrder, type CatalogProductForOrder } from '@/shared/lib/pricing';

export const dynamic = 'force-dynamic';

function timingSafeHexEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData,
    } = parsed.data;

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: 'Razorpay secret not configured' },
        { status: 500 }
      );
    }

    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest('hex');

    if (!timingSafeHexEquals(digest, razorpay_signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const supabaseUserClient = createClient();
    const {
      data: { user },
    } = await supabaseUserClient.auth.getUser();

    const adminClient = createSupabaseAdminClient();

    // Idempotency: prevent duplicate order insertion on client retries
    const { data: existingOrder } = await adminClient
      .from('orders')
      .select('id')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (existingOrder) {
      return NextResponse.json({
        success: true,
        orderId: String(existingOrder.id),
        duplicate: true,
      });
    }

    // Recompute authoritative order subtotal, shipping & total from DB prices
    const productIds = Array.from(
      new Set(
        orderData.items
          .map((i) => Number(i.productId))
          .filter((id) => Number.isInteger(id) && id > 0)
      )
    );

    const { data: catalogProducts, error: catalogError } = await adminClient
      .from('products')
      .select('id, name, slug, price, stock_count, images')
      .in('id', productIds);

    if (catalogError) throw catalogError;

    const catalogList = (catalogProducts as CatalogProductForOrder[] | null) ?? [];
    let computed;
    try {
      computed = computeValidatedOrder(orderData.items, catalogList);
    } catch (pricingErr: unknown) {
      return NextResponse.json(
        {
          error:
            pricingErr instanceof Error ? pricingErr.message : 'Invalid order items',
        },
        { status: 400 }
      );
    }

    // Verify Razorpay order amount matches server-computed total
    if (process.env.RAZORPAY_KEY_ID) {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: secret,
      });
      const rzpOrder = await razorpay.orders.fetch(razorpay_order_id);
      const expectedPaise = Math.round(computed.total * 100);
      if (Number(rzpOrder.amount) !== expectedPaise) {
        return NextResponse.json(
          { error: 'Payment amount mismatch detected' },
          { status: 400 }
        );
      }
    }

    const { data: savedOrder, error: orderError } = await adminClient
      .from('orders')
      .insert({
        user_id: user?.id ?? null,
        razorpay_order_id,
        payment_id: razorpay_payment_id,
        shipping_address: orderData.shippingAddress,
        subtotal: computed.subtotal,
        total: computed.total,
        order_status: 'confirmed',
        payment_status: 'captured',
      })
      .select('id')
      .single();

    if (orderError) {
      throw orderError;
    }

    const orderItemsPayload = computed.items.map((item) => ({
      order_id: savedOrder.id,
      product_id: item.product_id,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      slug: item.slug,
    }));

    const { error: itemsError } = await adminClient
      .from('order_items')
      .insert(orderItemsPayload);

    if (itemsError) {
      throw itemsError;
    }

    // Decrement product stock counts atomically where possible
    const stockLookup = new Map(catalogList.map((p) => [p.id, p.stock_count]));
    await Promise.all(
      computed.items.map((item) => {
        const currentStock = stockLookup.get(item.product_id) ?? item.quantity;
        const nextStock = Math.max(0, currentStock - item.quantity);
        return adminClient
          .from('products')
          .update({ stock_count: nextStock })
          .eq('id', item.product_id);
      })
    );

    return NextResponse.json({
      success: true,
      orderId: String(savedOrder.id),
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Failed to verify payment and save order' },
      { status: 500 }
    );
  }
}
