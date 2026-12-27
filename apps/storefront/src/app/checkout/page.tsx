"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import Image from 'next/image';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { CheckCircle2, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AddressDTO } from '@/shared/types/database';

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  on: (event: string, cb: (res: { error: { description: string } }) => void) => void;
  open: () => void;
}

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useStore();
  const [mounted, setMounted] = useState(false);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<AddressDTO[]>([]);
  const [saveAddress, setSaveAddress] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setMounted(true);
    fetch('/api/addresses')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setSavedAddresses(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (mounted && cart.length === 0) {
      router.push('/cart');
    }
  }, [mounted, cart.length, router]);

  if (!mounted || cart.length === 0) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 0 && subtotal < 2000 ? 99 : 0;
  const total = subtotal + shipping;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormError('');
  };

  const applySavedAddress = (addr: AddressDTO) => {
    setFormData({
      name: addr.name,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    });
    setFormError('');
  };

  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(formData.phone)) {
      setFormError('Please enter a valid 10-digit phone number');
      return;
    }
    if (!/^\d{6}$/.test(formData.pincode)) {
      setFormError('Please enter a valid 6-digit pincode');
      return;
    }

    if (saveAddress) {
      fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      }).catch(() => {});
    }

    setActiveStep(2);
  };

  const initializeRazorpay = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      const order = await res.json();

      if (!res.ok || order.error) {
        throw new Error(order.error || 'Failed to create order');
      }

      const RazorpayCtor = (window as RazorpayWindow).Razorpay;
      if (!RazorpayCtor) {
        throw new Error('Payment SDK is still loading. Please try again.');
      }

      const razorpayOptions: Record<string, unknown> = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'Dey Opticals',
        description: 'Thank you for your purchase',
        order_id: order.id,
        handler: async function (response: RazorpayHandlerResponse) {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderData: {
                  items: cart.map((i) => ({
                    productId: i.id,
                    quantity: i.quantity,
                  })),
                  shippingAddress: formData,
                },
              }),
            });
            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.success) {
              clearCart();
              router.push(`/order-confirmation/${verifyData.orderId}`);
            } else {
              toast.error(
                verifyData.error || 'Payment verification failed. Please contact support.'
              );
            }
          } catch {
            toast.error('Something went wrong during verification.');
          }
        },
        prefill: {
          name: formData.name,
          contact: formData.phone,
        },
        theme: {
          color: '#121a2f',
        },
      };

      const rzp1 = new RazorpayCtor(razorpayOptions);
      rzp1.on('payment.failed', (response) => {
        toast.error(response.error.description);
      });
      rzp1.open();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Payment initialization failed.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-8 sm:py-12 max-w-4xl min-h-[70vh]">
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary mb-6 sm:mb-8">
          Checkout
        </h1>

        <div className="space-y-4">
          {/* Step 1: Shipping Address */}
          <div
            className={`liquid-glass rounded-3xl overflow-hidden ${
              activeStep === 1 ? 'ring-2 ring-primary/40' : ''
            }`}
          >
            <div
              className="bg-white/60 px-5 sm:px-6 py-4 flex justify-between items-center cursor-pointer"
              onClick={() => activeStep > 1 && setActiveStep(1)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    activeStep === 1
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  1
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-heading text-primary">
                  Shipping Address
                </h2>
              </div>
              {activeStep > 1 ? (
                <CheckCircle2 className="text-green-500 w-5 h-5" />
              ) : activeStep === 1 ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </div>

            {activeStep === 1 && (
              <div className="p-5 sm:p-6 border-t border-white/70 space-y-5">
                {savedAddresses.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                      Saved Addresses
                    </p>
                    <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => applySavedAddress(addr)}
                          className="shrink-0 text-left px-3.5 py-2.5 rounded-2xl bg-white/85 border border-white hover:border-primary/40 text-xs space-y-0.5 max-w-[220px]"
                        >
                          <p className="font-semibold text-primary flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {addr.name}
                          </p>
                          <p className="text-gray-600 truncate">{addr.address}</p>
                          <p className="text-gray-500">
                            {addr.city}, {addr.pincode}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleShippingSubmit}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Full Name</label>
                    <input
                      required
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Phone Number</label>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-sm font-medium">Street Address</label>
                    <input
                      required
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">City</label>
                    <input
                      required
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">State</label>
                    <input
                      required
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Pincode (6 digits)</label>
                    <input
                      required
                      type="text"
                      maxLength={6}
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      className="w-full border rounded-xl px-3 py-2 bg-white/85 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    />
                  </div>

                  <div className="md:col-span-2 flex items-center gap-2">
                    <input
                      id="save-address"
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary"
                    />
                    <label htmlFor="save-address" className="text-xs sm:text-sm text-gray-600">
                      Save this address to my account
                    </label>
                  </div>

                  {formError && (
                    <p className="md:col-span-2 text-red-600 text-xs sm:text-sm font-medium">
                      {formError}
                    </p>
                  )}

                  <div className="md:col-span-2 pt-2">
                    <Button type="submit" className="w-full sm:w-auto">
                      Continue to Review
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Step 2: Order Review */}
          <div
            className={`liquid-glass rounded-3xl overflow-hidden ${
              activeStep === 2 ? 'ring-2 ring-primary/40' : ''
            }`}
          >
            <div
              className={`px-5 sm:px-6 py-4 flex justify-between items-center ${
                activeStep >= 2
                  ? 'cursor-pointer bg-white/60'
                  : 'bg-white/30 cursor-not-allowed opacity-60'
              }`}
              onClick={() => activeStep > 2 && setActiveStep(2)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    activeStep === 2
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  2
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-heading text-primary">
                  Order Review
                </h2>
              </div>
              {activeStep > 2 ? (
                <CheckCircle2 className="text-green-500 w-5 h-5" />
              ) : activeStep === 2 ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </div>

            {activeStep === 2 && (
              <div className="p-5 sm:p-6 border-t border-white/70">
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center border-b border-white/80 pb-4 gap-3"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-16 h-16 relative bg-slate-100 rounded-xl border border-white overflow-hidden shrink-0">
                          <Image
                            src={item.image || '/banner1.jpg'}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-primary truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-sm shrink-0">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-sm mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between items-center text-base sm:text-lg font-bold text-primary pt-2 border-t border-white/70">
                    <span>Total Amount Payable:</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <Button onClick={() => setActiveStep(3)}>Continue to Payment</Button>
              </div>
            )}
          </div>

          {/* Step 3: Payment */}
          <div
            className={`liquid-glass rounded-3xl overflow-hidden ${
              activeStep === 3 ? 'ring-2 ring-primary/40' : ''
            }`}
          >
            <div
              className={`px-5 sm:px-6 py-4 flex justify-between items-center ${
                activeStep === 3 ? 'bg-white/60' : 'bg-white/30 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    activeStep === 3
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  3
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-heading text-primary">
                  Payment
                </h2>
              </div>
            </div>

            {activeStep === 3 && (
              <div className="p-6 sm:p-8 border-t border-white/70 text-center">
                <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                  You are about to securely pay ₹{total.toLocaleString('en-IN')} via Razorpay. Final totals are verified on our server before payment capture.
                </p>
                <Button
                  size="lg"
                  className="px-10 font-semibold text-base rounded-full"
                  onClick={initializeRazorpay}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : `Pay ₹${total.toLocaleString('en-IN')}`}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
