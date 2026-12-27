"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Eye, ShoppingBag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '@/store/useStore';
import { Card } from './Card';
import { Badge } from './Badge';
import { PriceTag } from './PriceTag';
import { Button } from './Button';
import { BrandWordmark } from './BrandWordmark';

export interface ProductCardProps {
  id: string | number;
  slug?: string;
  image: string;
  brand: string;
  name: string;
  badge?: string;
  discountPercent?: number;
  price: number;
  mrp: number;
  frameShape?: string;
  description?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  slug,
  image,
  brand,
  name,
  badge,
  discountPercent,
  price,
  mrp,
  frameShape,
  description,
}) => {
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();
  const [mounted, setMounted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const itemId = id.toString();
  const itemSlug = slug || itemId;
  const safeImage = image || '/banner1.jpg';
  const isWishlisted = mounted ? isInWishlist(itemId) : false;

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      if (isWishlisted) {
        removeFromWishlist(itemId);
        toast.success('Removed from wishlist');
      } else {
        addToWishlist({
          id: itemId,
          name,
          price,
          image: safeImage,
          slug: itemSlug,
        });
        toast.success('Saved to wishlist');
      }
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    addToCart({
      id: itemId,
      name,
      price,
      image: safeImage,
      slug: itemSlug,
      quantity: 1,
    });
    toast.success('Added to cart');
  };

  const handleOpenQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setQuickViewOpen(true);
  };

  return (
    <>
      <Card className="overflow-hidden group flex flex-col relative h-full border border-gold/25 hover:border-gold/55 transition-all duration-300 hover:shadow-glass-lg">
        {/* Top-right floating actions: Wishlist & Quick View */}
        <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlistToggle}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full liquid-glass-strong flex items-center justify-center active:scale-90 transition-transform"
            aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          >
            <Heart
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
                isWishlisted ? 'fill-signature text-signature' : 'text-primary hover:text-signature'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={handleOpenQuickView}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full liquid-glass-strong flex items-center justify-center text-primary hover:text-signature active:scale-90 transition-transform"
            aria-label={`Quick view ${name}`}
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Badges container (top left) */}
        <div className="absolute top-2 left-2 z-20 flex flex-col gap-1">
          {badge && (
            <Badge
              variant="gold"
              className="text-[10px] px-2 py-0.5"
            >
              {badge}
            </Badge>
          )}
          {discountPercent !== undefined && discountPercent > 0 && (
            <Badge
              variant="destructive"
              className="text-[10px] px-2 py-0.5"
            >
              {discountPercent}% OFF
            </Badge>
          )}
        </div>

        {/* Image Wrapper — object-contain ensures full product photo displays without cropping */}
        <div className="relative aspect-[4/3] bg-white overflow-hidden">
          <Image
            src={safeImage}
            alt={name}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
            onLoad={() => setImgLoaded(true)}
            className={`object-contain p-1.5 sm:p-2 group-hover:scale-[1.03] transition-all duration-500 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {!imgLoaded && (
            <div className="absolute inset-0 bg-soft animate-pulse" />
          )}
        </div>

        {/* Content */}
        <div className="p-2.5 sm:p-4 flex flex-col flex-grow bg-white/60">
          <span className="text-[10px] sm:text-xs font-semibold text-muted uppercase tracking-wider mb-0.5 truncate">
            {brand.trim().toLowerCase() === 'dey opticals' ? <BrandWordmark /> : brand}
          </span>
          <h3 className="font-heading font-semibold text-xs sm:text-sm md:text-base text-primary line-clamp-1 mb-1.5">
            {name}
          </h3>

          <div className="mt-auto pt-1">
            <PriceTag price={price} mrp={mrp} />
          </div>

          <Button
            size="sm"
            className="w-full mt-2.5 sm:mt-3 font-semibold text-[11px] sm:text-sm h-8 sm:h-9 gap-1.5"
            variant="primary"
            onClick={handleAddToCart}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Add to Cart</span>
          </Button>
        </div>
      </Card>

      {/* Liquid Glass Quick View Modal / Sheet */}
      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setQuickViewOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${name}`}
        >
          <div
            className="w-full sm:max-w-lg liquid-glass-strong rounded-t-3xl sm:rounded-3xl p-5 pb-safe animate-sheet-up max-h-[88vh] overflow-y-auto"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="w-10 h-1 bg-gold/60 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {brand.trim().toLowerCase() === 'dey opticals' ? <BrandWordmark /> : brand}
                </p>
                <h3 className="text-lg sm:text-xl font-bold font-heading text-primary">
                  {name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickViewOpen(false)}
                className="w-9 h-9 rounded-full bg-ivory flex items-center justify-center text-primary hover:text-signature shrink-0"
                aria-label="Close quick view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-white mb-4 border border-gold/25">
              <Image
                src={safeImage}
                alt={name}
                fill
                sizes="(max-width: 640px) 92vw, 480px"
                className="object-contain p-2"
              />
              {discountPercent !== undefined && discountPercent > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute top-3 left-3"
                >
                  {discountPercent}% OFF
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 mb-3">
              <PriceTag price={price} mrp={mrp} className="text-lg" />
              {frameShape && (
                <span className="px-3 py-1 rounded-full bg-ivory border border-gold/40 text-xs font-semibold capitalize text-primary">
                  {frameShape.replace('-', ' ')}
                </span>
              )}
            </div>

            {description && (
              <p className="text-sm text-muted line-clamp-3 mb-5">
                {description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="primary"
                className="w-full font-semibold"
                onClick={(e) => {
                  handleAddToCart(e);
                  setQuickViewOpen(false);
                }}
              >
                Add to Cart
              </Button>
              <Link
                href={`/products/${itemSlug}`}
                onClick={() => setQuickViewOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-primary text-primary bg-white hover:bg-ivory font-semibold text-sm h-10 px-4 transition-colors"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
