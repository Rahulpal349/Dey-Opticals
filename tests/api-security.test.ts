import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetUser = vi.fn();

vi.mock('../apps/admin/src/lib/supabase/server', () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock('../apps/storefront/src/lib/supabase/server', () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

describe('Authorization & payment security guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RAZORPAY_KEY_SECRET = 'test_secret';
    process.env.RAZORPAY_KEY_ID = 'rzp_test_123';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook_secret';
  });

  it('rejects unauthenticated and non-admin callers in Admin requireAdmin()', async () => {
    const { requireAdmin } = await import('../apps/admin/src/lib/auth');

    mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    const unauth = await requireAdmin();
    expect(unauth.errorResponse?.status).toBe(401);

    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: 'u1', app_metadata: { role: 'customer' } } },
      error: null,
    });
    const forbidden = await requireAdmin();
    expect(forbidden.errorResponse?.status).toBe(403);

    mockGetUser.mockResolvedValueOnce({
      data: { user: { id: 'a1', app_metadata: { role: 'admin' } } },
      error: null,
    });
    const ok = await requireAdmin();
    expect(ok.errorResponse).toBeNull();
    expect(ok.user?.id).toBe('a1');
  });

  it('rejects unauthenticated calls to /api/create-order', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });
    const { POST } = await import(
      '../apps/storefront/src/app/api/create-order/route'
    );
    const req = new Request('http://localhost:3000/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ productId: '1', quantity: 1 }] }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('rejects forged Razorpay signatures in /api/verify-payment and /api/webhooks/razorpay', async () => {
    const { POST: verifyPayment } = await import(
      '../apps/storefront/src/app/api/verify-payment/route'
    );
    const verifyReq = new Request('http://localhost:3000/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: 'order_123',
        razorpay_payment_id: 'pay_456',
        razorpay_signature: 'invalid_signature',
        orderData: {
          items: [{ productId: '1', quantity: 1 }],
          shippingAddress: {
            name: 'Rahul Dey',
            phone: '9876543210',
            address: 'Beliatore Main Road',
            city: 'Bankura',
            state: 'West Bengal',
            pincode: '722203',
          },
        },
      }),
    });
    const verifyRes = await verifyPayment(verifyReq);
    expect(verifyRes.status).toBe(400);

    const { POST: webhook } = await import(
      '../apps/storefront/src/app/api/webhooks/razorpay/route'
    );
    const webhookReq = new Request(
      'http://localhost:3000/api/webhooks/razorpay',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-razorpay-signature': 'bad_sig',
        },
        body: JSON.stringify({ event: 'payment.captured' }),
      }
    );
    const webhookRes = await webhook(webhookReq);
    expect(webhookRes.status).toBe(400);
  });
});
