import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout title="Shipping Policy">
      <p>
        Last updated:{' '}
        {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
      </p>

      <h3>1. Free &amp; Flat-Rate Shipping</h3>
      <p>
        We offer <strong>free shipping</strong> on all orders of ₹2,000 and above across India. Orders below ₹2,000 carry a flat ₹99 standard shipping fee.
      </p>

      <h3>2. Dispatch &amp; Delivery Timelines</h3>
      <ul>
        <li>
          <strong>Non-prescription frames, sunglasses &amp; contact lenses:</strong> Dispatched within 24–48 hours and delivered in 3–5 business days.
        </li>
        <li>
          <strong>Custom prescription eyewear:</strong> Precision lens edging and quality inspection take 2–3 business days before dispatch; total delivery takes 5–7 business days.
        </li>
      </ul>

      <h3>3. Order Tracking</h3>
      <p>
        Once your order is confirmed, you can check live status updates anytime in your{' '}
        <a href="/orders">Order History</a>.
      </p>

      <h3>4. Local Store Pickup &amp; Support</h3>
      <p>
        Customers near Beliatore, Bankura can also visit our store (Stall No-15, Near Beliatore Gram Panchayat) or call <a href="tel:07551808245">075518 08245</a> for delivery assistance.
      </p>
    </PolicyLayout>
  );
}
