"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Package, Truck, Home, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import toast from 'react-hot-toast';
import type { OrderDTO } from '@/shared/types/database';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const [mounted, setMounted] = useState(false);
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (orderId) {
      fetch(`/api/orders/${orderId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.id) setOrder(data);
        })
        .catch(() => {});
    }
  }, [orderId]);

  if (!mounted) return null;

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 4);
  const deliveryStr = deliveryDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const handleDownloadInvoice = () => {
    setDownloading(true);
    try {
      const lines = [
        'DEY OPTICALS — TAX INVOICE SUMMARY',
        'Store: Stall No-15, Near Beliatore Gram Panchayat, Beliatore, WB 722203',
        'Phone: 075518 08245',
        '------------------------------------------------------------',
        `Order ID: ${order?.orderId || String(orderId)}`,
        `Order Date: ${
          order?.createdAt
            ? new Date(order.createdAt).toLocaleString('en-IN')
            : new Date().toLocaleString('en-IN')
        }`,
        `Payment ID: ${order?.paymentId || 'Razorpay Verified'}`,
        `Status: ${order?.orderStatus || 'confirmed'}`,
        '',
        ...(order?.items?.length
          ? [
              'Items:',
              ...order.items.map(
                (i) =>
                  `- ${i.name} x${i.quantity} @ INR ${i.price.toLocaleString('en-IN')}`
              ),
              '',
              `Subtotal: INR ${order.subtotal.toLocaleString('en-IN')}`,
              `Total Paid: INR ${order.total.toLocaleString('en-IN')}`,
            ]
          : ['View full itemized order details in your Order History (/orders).']),
      ];

      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dey-opticals-invoice-${String(orderId)}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Invoice downloaded');
    } catch {
      toast.error('Unable to download invoice');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-10 sm:py-16 max-w-3xl min-h-[70vh]">
      <div className="liquid-glass rounded-3xl p-6 sm:p-8 md:p-12 text-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9 sm:w-10 sm:h-10 text-green-600" />
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading mb-3 text-primary">
          Order Confirmed!
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mb-2">
          Thank you for shopping with <BrandWordmark />.
        </p>
        <p className="text-xs sm:text-sm text-gray-500 mb-8">
          Your order ID is{' '}
          <span className="font-mono font-semibold text-text">
            {order?.orderId || orderId}
          </span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="flex flex-col items-center p-4 bg-white/80 border border-white rounded-2xl">
            <Package className="w-6 h-6 text-accent mb-2" />
            <span className="text-sm font-semibold mb-1">Processing</span>
            <span className="text-xs text-gray-500">We&apos;re packing it up</span>
          </div>
          <div className="flex flex-col items-center p-4 bg-white/50 border border-white rounded-2xl opacity-65">
            <Truck className="w-6 h-6 text-gray-400 mb-2" />
            <span className="text-sm font-semibold mb-1">Shipped</span>
            <span className="text-xs text-gray-500">On the way</span>
          </div>
          <div className="flex flex-col items-center p-4 bg-white/50 border border-white rounded-2xl opacity-65">
            <Home className="w-6 h-6 text-gray-400 mb-2" />
            <span className="text-sm font-semibold mb-1">Delivered</span>
            <span className="text-xs text-gray-500">Est. {deliveryStr}</span>
          </div>
        </div>

        <div className="bg-white/75 border border-white rounded-2xl p-4 sm:p-5 mb-8 text-left text-sm max-w-lg mx-auto">
          <p className="font-semibold text-gray-900 mb-1">Tax Invoice (GST)</p>
          <p className="text-gray-600 text-xs sm:text-sm mb-3">
            A GST-compliant tax invoice will be sent to your registered email address shortly. <BrandWordmark /> is a GST-registered business.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2"
            onClick={handleDownloadInvoice}
            disabled={downloading}
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Preparing...' : 'Download Invoice Copy'}
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href={`/orders/${orderId}`} className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto font-semibold rounded-full px-7">
              Track Order
            </Button>
          </Link>
          <Link href="/products" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-full px-7">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
