"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, addToCart } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (wishlist.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center min-h-[65vh]">
        <div className="w-20 h-20 liquid-glass rounded-full flex items-center justify-center mb-5 border border-gold/30">
          <Heart className="w-9 h-9 text-signature/70" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary mb-3">
          Your wishlist is empty
        </h1>
        <p className="text-sm text-muted mb-7 max-w-md">
          Save frames you love and move them to your cart whenever you&apos;re ready.
        </p>
        <Link href="/products">
          <Button variant="promo" size="lg" className="font-semibold rounded-full px-8">
            Explore Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-8 sm:py-12 min-h-[70vh]">
      <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary mb-6">
        My Wishlist ({wishlist.length})
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
        {wishlist.map((item) => (
          <div
            key={item.id}
            className="liquid-glass rounded-2xl overflow-hidden group flex flex-col border border-gold/25"
          >
            <div className="relative aspect-[4/3] bg-soft">
              <Link href={`/products/${item.slug}`}>
                <Image
                  src={item.image || '/banner1.jpg'}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 48vw, 25vw"
                  className="object-cover"
                />
              </Link>
              <button
                type="button"
                onClick={() => {
                  removeFromWishlist(item.id);
                  toast.success('Removed from wishlist');
                }}
                className="absolute top-2 right-2 p-2 liquid-glass-strong rounded-full text-signature hover:bg-signature/10 transition-colors z-10"
                aria-label={`Remove ${item.name} from wishlist`}
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
            <div className="p-3 sm:p-4 flex flex-col flex-1">
              <Link href={`/products/${item.slug}`}>
                <h3 className="font-heading font-semibold text-xs sm:text-sm md:text-base text-primary line-clamp-1 mb-1 group-hover:text-signature transition-colors">
                  {item.name}
                </h3>
              </Link>
              <span className="font-bold text-primary text-sm sm:text-lg mb-3">
                ₹{item.price.toLocaleString('en-IN')}
              </span>

              <Button
                variant="secondary"
                size="sm"
                className="w-full mt-auto flex items-center gap-1.5 text-xs sm:text-sm"
                onClick={() => {
                  addToCart({ ...item, quantity: 1 });
                  removeFromWishlist(item.id);
                  toast.success('Moved to cart');
                }}
              >
                <ShoppingCart className="w-3.5 h-3.5" /> Move to Cart
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
