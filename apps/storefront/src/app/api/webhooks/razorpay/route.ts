import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

function timingSafeHexEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      return NextResponse.json(
        { error: 'Missing signature or secret' },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!timingSafeHexEquals(expectedSignature, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const razorpayOrderId = event.payload?.payment?.entity?.order_id;

    if (!razorpayOrderId) {
      return NextResponse.json({ error: 'No order_id in event' }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    const { data: order, error: findError } = await supabase
      .from('orders')
      .select('id, order_status, payment_status, payment_id, webhook_log')
      .eq('razorpay_order_id', razorpayOrderId)
      .maybeSingle();

    if (findError) {
      throw findError;
    }

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const currentLog = Array.isArray(order.webhook_log) ? order.webhook_log : [];
    const updatedLog = [
      ...currentLog,
      {
        event: event.event,
        timestamp: new Date().toISOString(),
        data: event.payload,
      },
    ];

    let paymentStatus = order.payment_status;
    let orderStatus = order.order_status;
    let paymentId = order.payment_id;

    switch (event.event) {
      case 'payment.captured':
        if (paymentStatus !== 'captured') {
          paymentStatus = 'captured';
          orderStatus = 'confirmed';
          paymentId = event.payload.payment.entity.id;
        }
        break;
      case 'payment.failed':
        if (paymentStatus !== 'captured') {
          paymentStatus = 'failed';
        }
        break;
      case 'refund.processed':
        paymentStatus = 'refunded';
        orderStatus = 'cancelled';
        break;
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({
        payment_status: paymentStatus,
        order_status: orderStatus,
        payment_id: paymentId,
        webhook_log: updatedLog,
      })
      .eq('id', order.id);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
