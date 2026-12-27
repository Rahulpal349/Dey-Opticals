"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { PriceTag } from '@/components/ui/PriceTag';
import { Badge } from '@/components/ui/Badge';
import {
  Heart,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Zap,
  ShoppingBag,
  Camera,
} from 'lucide-react';
import { ProductCard } from '@/components/ui/ProductCard';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { useStore } from '@/store/useStore';
import { isProductTryOnEligible } from '@/lib/tryon/types';
import toast from 'react-hot-toast';
import type { ProductDTO } from '@/shared/types/database';

const VirtualTryOn = dynamic(
  () =>
    import('@/components/tryon/VirtualTryOn').then((m) => m.VirtualTryOn),
  { ssr: false }
);

function resolveColorSwatch(colorName: string): string {
  const lower = colorName.toLowerCase();
  if (lower.includes('rose') || lower.includes('pink')) return '#E88DA1';
  if (lower.includes('gold')) return '#D9AD55';
  if (lower.includes('tortoise') || lower.includes('amber') || lower.includes('brown')) return '#7C4728';
  if (lower.includes('silver') || lower.includes('grey') || lower.includes('gray')) return '#C0C6D0';
  if (lower.includes('clear') || lower.includes('transparent') || lower.includes('crystal')) return '#F0F1F4';
  if (lower.includes('red') || lower.includes('maroon')) return '#D71920';
  if (lower.includes('blue') || lower.includes('navy')) return '#22457A';
  if (lower.includes('green') || lower.includes('olive')) return '#2F6B4F';
  if (lower.includes('white') || lower.includes('ivory')) return '#FFFFFF';
  return '#151C30';
}

export default function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { cart, addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();
  const galleryRef = useRef<HTMLDivElement>(null);

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [related, setRelated] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [tryOnOpen, setTryOnOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const availableColors = useMemo(
    () => (product?.colors ?? []).map((c) => c.trim()).filter(Boolean),
    [product]
  );

  useEffect(() => {
    setSelectedColor(availableColors[0] || '');
  }, [availableColors]);

  const isWishlisted = mounted && product ? isInWishlist(product.id) : false;
  const cartCount = mounted ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${slug}`, { cache: 'no-store' });
        if (res.status === 404) {
          router.push('/404');
          return;
        }
        const data = await res.json();
        setProduct(data.product ?? null);
        setRelated(data.relatedProducts ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchProduct();
  }, [slug, router]);

  if (loading) {
    return (
      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 mb-12">
          <div className="md:col-span-6 aspect-square sm:aspect-[4/3] bg-white/70 animate-pulse rounded-3xl" />
          <div className="md:col-span-6 space-y-4">
            <div className="w-1/4 h-4 bg-white/70 animate-pulse rounded" />
            <div className="w-3/4 h-9 bg-white/70 animate-pulse rounded" />
            <div className="w-1/2 h-14 bg-white/70 animate-pulse rounded-2xl" />
            <div className="w-full h-20 bg-white/70 animate-pulse rounded-2xl" />
            <div className="w-full h-12 bg-white/70 animate-pulse rounded-2xl mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images =
    product.images && product.images.length > 0 ? product.images : ['/banner1.jpg'];

  const selectImage = (index: number) => {
    setActiveImage(index);
    if (galleryRef.current) {
      galleryRef.current.scrollTo({
        left: index * galleryRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleGalleryScroll = () => {
    if (!galleryRef.current || galleryRef.current.clientWidth === 0) return;
    const idx = Math.round(galleryRef.current.scrollLeft / galleryRef.current.clientWidth);
    if (idx !== activeImage && idx >= 0 && idx < images.length) {
      setActiveImage(idx);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: images[0],
      slug: product.slug,
      quantity,
    });
    toast.success(
      selectedColor ? `Added to cart (${selectedColor})` : 'Added to cart'
    );
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: images[0],
      slug: product.slug,
      quantity,
    });
    router.push('/checkout');
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: images[0],
        slug: product.slug,
      });
      toast.success('Added to wishlist');
    }
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-7 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted mb-4 sm:mb-6 capitalize truncate">
        <Link href="/" className="hover:text-signature transition-colors">
          Home
        </Link>{' '}
        /{' '}
        <Link
          href={`/products?category=${product.category}`}
          className="hover:text-signature transition-colors"
        >
          {product.category.replace('-', ' ')}
        </Link>{' '}
        / <span className="text-primary font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 lg:gap-10 mb-12 items-start">
        {/* Left: Full-Frame Swipeable Product Image Gallery */}
        <div className="md:col-span-6 flex flex-col gap-3 md:sticky md:top-20">
          <div className="relative rounded-3xl overflow-hidden bg-white shadow-sm border border-gold/25">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
            >
              {images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="relative w-full shrink-0 snap-start aspect-square sm:aspect-[4/3] bg-white flex items-center justify-center"
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 767px) 96vw, 48vw"
                    className="object-contain p-1.5 sm:p-2.5"
                  />
                </div>
              ))}
            </div>

            {product.isNewArrival && (
              <Badge variant="gold" className="absolute top-3 left-3 z-10 shadow-sm">
                NEW
              </Badge>
            )}
            {product.discountPercent > 0 && (
              <Badge
                variant="destructive"
                className="absolute top-3 right-3 z-10 shadow-sm"
              >
                {product.discountPercent}% OFF
              </Badge>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-glass-dark">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectImage(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeImage === idx ? 'w-5 bg-signature' : 'w-1.5 bg-white/50'
                    }`}
                    aria-label={`View image ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectImage(idx)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl overflow-hidden bg-white border-2 transition-all ${
                    activeImage === idx
                      ? 'border-signature shadow-sm'
                      : 'border-gold/25 opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Virtual Try-On Trigger or Explicit Unavailable Notice */}
          {isProductTryOnEligible(product) ? (
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setTryOnOpen(true)}
              className="w-full h-12 rounded-2xl border-gold/55 bg-gradient-to-r from-ivory via-white to-gold/15 hover:from-primary hover:to-primary hover:text-white text-primary font-bold tracking-wide gap-2.5 shadow-sm transition-all"
            >
              <Camera className="w-5 h-5 text-signature shrink-0" />
              <span>TRY ON VIRTUALLY</span>
            </Button>
          ) : (
            <div className="w-full px-4 py-2.5 rounded-2xl bg-ivory/80 border border-gold/25 text-center text-xs font-medium text-muted">
              Virtual try-on unavailable for this product
            </div>
          )}
        </div>

        {/* Right: Product Info Column */}
        <div className="md:col-span-6 liquid-glass rounded-3xl p-4 sm:p-6 lg:p-7 flex flex-col border border-gold/25">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">
              {product.brand.trim().toLowerCase() === 'dey opticals' ? (
                <BrandWordmark />
              ) : (
                product.brand
              )}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                product.stockCount > 0
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-signature/10 text-signature border border-signature/25'
              }`}
            >
              {product.stockCount > 0
                ? `${product.stockCount} In Stock`
                : 'Out of Stock'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-4 font-heading leading-tight">
            {product.name}
          </h1>

          {/* Highlighted Price & Discount Callout */}
          <div className="mb-5 rounded-2xl bg-gradient-to-r from-signature/[0.08] via-white to-gold/20 border border-gold/45 px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm flex items-center justify-between flex-wrap gap-2">
            <PriceTag price={product.price} mrp={product.mrp} size="lg" />
            {product.discountPercent > 0 && (
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-signature text-white text-xs sm:text-sm font-bold tracking-wide shadow-sm">
                Save {product.discountPercent}%
              </span>
            )}
          </div>

          {/* Admin-Configured Available Colours (rendered only when configured) */}
          {availableColors.length > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Available Colours
                </span>
                <span className="text-xs font-semibold text-primary">
                  {selectedColor}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((colorName) => {
                  const active = selectedColor === colorName;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setSelectedColor(colorName)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active
                          ? 'border-primary bg-primary text-white shadow-sm'
                          : 'border-gold/30 bg-ivory text-primary hover:border-primary/50'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: resolveColorSwatch(colorName) }}
                      />
                      <span>{colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Compact Quantity & Wishlist (+ Tablet/Desktop Inline Actions) */}
          <div className="space-y-2.5 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center bg-ivory border border-gold/30 rounded-xl h-10 sm:h-11">
                <button
                  type="button"
                  className="px-3 text-base sm:text-lg text-primary hover:text-signature"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-7 text-center font-semibold text-sm text-primary">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="px-3 text-base sm:text-lg text-primary hover:text-signature"
                  onClick={() =>
                    setQuantity(
                      Math.min(Math.max(1, product.stockCount), quantity + 1)
                    )
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                size="lg"
                className="hidden md:inline-flex flex-1 h-11 text-sm lg:text-base font-semibold gap-2"
                onClick={handleAddToCart}
                disabled={product.stockCount === 0}
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </Button>

              <button
                type="button"
                onClick={toggleWishlist}
                className={`h-10 sm:h-11 px-3.5 md:px-0 md:w-11 rounded-xl border flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
                  isWishlisted
                    ? 'border-signature bg-signature/10 text-signature'
                    : 'border-gold/35 bg-ivory text-primary hover:text-signature hover:border-signature/40'
                }`}
                aria-label={
                  isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                }
              >
                <Heart
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    isWishlisted ? 'fill-signature' : ''
                  }`}
                />
                <span className="md:hidden text-xs font-semibold">
                  {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                </span>
              </button>
            </div>

            <Button
              variant="promo"
              size="lg"
              className="hidden md:inline-flex w-full h-11 text-sm lg:text-base font-semibold gap-2"
              onClick={handleBuyNow}
              disabled={product.stockCount === 0}
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </Button>
          </div>

          {/* Compact Key Features */}
          {product.features && product.features.length > 0 && (
            <div className="mb-4 pt-3 border-t border-gold/20">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Key Features
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {product.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ivory border border-gold/25 text-xs font-medium text-primary"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description (below Key Features) */}
          <div className="mb-5 pt-3 border-t border-gold/20">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Description
            </h3>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Compact Frame Specifications */}
          <div className="grid grid-cols-2 gap-2.5 mb-5 text-xs">
            <div className="bg-ivory/90 border border-gold/25 px-3 py-2.5 rounded-2xl">
              <span className="text-muted block mb-0.5 text-[11px]">Frame Shape</span>
              <span className="font-semibold capitalize text-primary">
                {product.frameShape.replace('-', ' ')}
              </span>
            </div>
            <div className="bg-ivory/90 border border-gold/25 px-3 py-2.5 rounded-2xl">
              <span className="text-muted block mb-0.5 text-[11px]">Category</span>
              <span className="font-semibold capitalize text-primary">
                {product.category.replace('-', ' ')}
              </span>
            </div>
          </div>

          {/* Trust Section */}
          <div className="grid grid-cols-3 gap-2.5 border-t border-gold/25 pt-4 mt-auto">
            <div className="flex flex-col items-center text-center gap-1">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                1 Year Warranty
              </span>
            </div>
            <div className="flex flex-col items-center text-center gap-1">
              <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                14 Day Returns
              </span>
            </div>
            <div className="flex flex-col items-center text-center gap-1">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                Free Shipping
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-6 sm:py-8">
          <div className="gold-divider mb-6" />
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-primary mb-5">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {related.map((rel) => (
              <Link key={rel.id} href={`/products/${rel.slug}`} className="block h-full">
                <ProductCard
                  id={rel.id}
                  slug={rel.slug}
                  brand={rel.brand}
                  name={rel.name}
                  price={rel.price}
                  mrp={rel.mrp}
                  image={rel.images?.[0] || '/banner1.jpg'}
                  discountPercent={rel.discountPercent}
                  frameShape={rel.frameShape}
                  description={rel.description}
                  badge={rel.isNewArrival ? 'NEW' : ''}
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Fixed Bottom Action Bar (Add to Cart & Buy Now) */}
      <div
        className="md:hidden fixed inset-x-0 bottom-0 z-50 liquid-glass-nav rounded-t-3xl border-t border-gold/40 px-3 pt-2.5"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <Link
            href="/cart"
            className="relative w-11 h-11 rounded-xl border border-gold/40 bg-white flex items-center justify-center text-primary hover:text-signature shrink-0 active:scale-95 transition-transform"
            aria-label="View shopping cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-signature text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          <Button
            size="lg"
            className="flex-1 h-11 text-sm font-semibold gap-1.5"
            onClick={handleAddToCart}
            disabled={product.stockCount === 0}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Add to Cart</span>
          </Button>

          <Button
            variant="promo"
            size="lg"
            className="flex-1 h-11 text-sm font-semibold gap-1.5"
            onClick={handleBuyNow}
            disabled={product.stockCount === 0}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>{product.stockCount === 0 ? 'Sold Out' : 'Buy Now'}</span>
          </Button>
        </div>
      </div>

      {tryOnOpen && (
        <VirtualTryOn
          isOpen={tryOnOpen}
          onClose={() => setTryOnOpen(false)}
          initialProduct={product}
          preloadedProducts={related}
        />
      )}
    </div>
  );
}
