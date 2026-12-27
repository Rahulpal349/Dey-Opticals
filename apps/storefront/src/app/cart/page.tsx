"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 0 && subtotal < 2000 ? 99 : 0;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center min-h-[65vh]">
        <div className="w-20 h-20 liquid-glass rounded-full flex items-center justify-center mb-5">
          <ShoppingBag className="w-9 h-9 text-gray-400" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary mb-3">
          Your Cart is Empty
        </h1>
        <p className="text-sm text-gray-500 mb-7 max-w-md">
          Looks like you haven&apos;t added anything to your cart yet. Discover our premium collections and find your perfect pair.
        </p>
        <Link href="/products">
          <Button size="lg" className="font-semibold rounded-full px-8">
            Continue Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-7 sm:py-12 min-h-[70vh]">
      <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary mb-6">
        Shopping Cart
      </h1>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
        <div className="lg:w-2/3 space-y-3">
          {cart.map((item) => (
            <div
              key={item.id}
              className="liquid-glass rounded-2xl p-4 sm:p-5 flex gap-4 sm:gap-5 items-start"
            >
              <Link href={`/products/${item.slug}`} className="shrink-0">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-slate-100 rounded-xl overflow-hidden border border-white">
                  <Image
                    src={item.image || '/banner1.jpg'}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              </Link>

              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <Link href={`/products/${item.slug}`} className="min-w-0">
                    <h3 className="font-semibold text-sm sm:text-lg text-primary hover:underline truncate">
                      {item.name}
                    </h3>
                  </Link>
                  <span className="font-bold text-sm sm:text-base text-primary shrink-0">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2">
                  <div className="flex items-center bg-white/80 border border-white rounded-xl h-9">
                    <button
                      type="button"
                      className="px-2.5 text-gray-600 hover:text-primary"
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs sm:text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="px-2.5 text-gray-600 hover:text-primary"
                      onClick={() => updateQuantity(item.id, Math.min(10, item.quantity + 1))}
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 hover:text-red-700 p-2 transition-colors flex items-center gap-1.5 text-xs sm:text-sm font-medium"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:w-1/3">
          <div className="liquid-glass rounded-3xl p-5 sm:p-6 sticky top-24">
            <h2 className="text-lg sm:text-xl font-bold font-heading text-primary mb-5">
              Order Summary
            </h2>

            <div className="space-y-3 mb-5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-text">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-text">
                  {shipping === 0 ? 'Free' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <div className="text-xs text-primary bg-primary/10 p-2.5 rounded-xl">
                  Add items worth ₹{(2000 - subtotal).toLocaleString('en-IN')} more for free shipping!
                </div>
              )}
              <div className="border-t border-gray-200/70 pt-3 flex justify-between items-center text-base sm:text-lg font-bold text-primary">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Link href="/checkout">
              <Button size="lg" className="w-full font-semibold rounded-2xl">
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
