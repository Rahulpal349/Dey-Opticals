import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData,
    } = body;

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

    if (digest !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Derive authenticated user on the server when available
    const supabaseUserClient = createClient();
    const {
      data: { user },
    } = await supabaseUserClient.auth.getUser();

    const adminClient = createSupabaseAdminClient();

    const { data: savedOrder, error: orderError } = await adminClient
      .from('orders')
      .insert({
        user_id: user?.id ?? null,
        razorpay_order_id,
        payment_id: razorpay_payment_id,
        shipping_address: orderData.shippingAddress,
        subtotal: orderData.subtotal,
        total: orderData.total,
        order_status: 'confirmed',
        payment_status: 'captured',
      })
      .select('id')
      .single();

    if (orderError) {
      throw orderError;
    }

    const items: Array<{
      productId?: string | number;
      id?: string | number;
      name: string;
      image?: string;
      price: number;
      quantity: number;
      slug?: string;
    }> = Array.isArray(orderData.items) ? orderData.items : [];
    if (items.length > 0) {
      const orderItemsPayload = items.map((item) => {
        const parsedProductId = Number(item.productId ?? item.id);
        return {
          order_id: savedOrder.id,
          product_id:
            Number.isInteger(parsedProductId) && parsedProductId > 0
              ? parsedProductId
              : null,
          name: item.name,
          image: item.image || '',
          price: Number(item.price),
          quantity: Number(item.quantity),
          slug: item.slug || '',
        };
      });

      const { error: itemsError } = await adminClient
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) {
        throw itemsError;
      }
    }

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
