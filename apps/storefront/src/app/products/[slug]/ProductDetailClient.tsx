"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { PriceTag } from '@/components/ui/PriceTag';
import { Badge } from '@/components/ui/Badge';
import { Heart, ShieldCheck, Truck, RefreshCcw, Zap, ShoppingBag } from 'lucide-react';
import { ProductCard } from '@/components/ui/ProductCard';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { useStore } from '@/store/useStore';
import toast from 'react-hot-toast';
import type { ProductDTO } from '@/shared/types/database';

const FRAME_COLORS = [
  { name: 'Obsidian Black', swatch: '#151C30' },
  { name: 'Classic Gold', swatch: '#D9AD55' },
  { name: 'Tortoise Amber', swatch: '#7c4728' },
  { name: 'Crystal Clear', swatch: '#F0F1F4' },
];

export default function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();
  const galleryRef = useRef<HTMLDivElement>(null);

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [related, setRelated] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(FRAME_COLORS[0].name);
  const [quantity, setQuantity] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isWishlisted = mounted && product ? isInWishlist(product.id) : false;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${slug}`);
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-12">
          <div className="aspect-[4/3] bg-white/70 animate-pulse rounded-3xl" />
          <div className="space-y-4">
            <div className="w-1/4 h-4 bg-white/70 animate-pulse rounded" />
            <div className="w-3/4 h-9 bg-white/70 animate-pulse rounded" />
            <div className="w-1/3 h-8 bg-white/70 animate-pulse rounded" />
            <div className="w-full h-24 bg-white/70 animate-pulse rounded-2xl" />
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
    toast.success(`Added to cart (${selectedColor})`);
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
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-5 sm:py-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted mb-4 sm:mb-6 capitalize truncate">
        <Link href="/" className="hover:text-signature transition-colors">
          Home
        </Link>{' '}
        /{' '}
        <Link href={`/products?category=${product.category}`} className="hover:text-signature transition-colors">
          {product.category.replace('-', ' ')}
        </Link>{' '}
        / <span className="text-primary font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 mb-14">
        {/* Swipeable Product Image Gallery */}
        <div className="flex flex-col gap-3">
          <div className="relative rounded-3xl overflow-hidden liquid-glass border border-gold/25">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
            >
              {images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="relative w-full shrink-0 snap-start aspect-[4/3] bg-soft"
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 768px) 96vw, 48vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            {product.isNewArrival && (
              <Badge variant="gold" className="absolute top-3.5 left-3.5 z-10">
                NEW
              </Badge>
            )}
            {product.discountPercent > 0 && (
              <Badge
                variant="destructive"
                className="absolute top-3.5 right-3.5 z-10"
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
            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectImage(idx)}
                  className={`relative w-18 h-18 sm:w-22 sm:h-22 min-w-[72px] min-h-[72px] shrink-0 rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImage === idx
                      ? 'border-signature shadow-sm'
                      : 'border-gold/25 opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="88px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="liquid-glass rounded-3xl p-5 sm:p-7 flex flex-col border border-gold/25">
          <span className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
            {product.brand.trim().toLowerCase() === 'dey opticals' ? <BrandWordmark /> : product.brand}
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-3 font-heading">
            {product.name}
          </h1>

          <div className="mb-5 flex items-center gap-3 flex-wrap">
            <PriceTag price={product.price} mrp={product.mrp} className="text-2xl" />
            {product.discountPercent > 0 && (
              <Badge variant="destructive">
                Save {product.discountPercent}%
              </Badge>
            )}
          </div>

          <p className="text-sm sm:text-base text-muted mb-6 leading-relaxed">
            {product.description}
          </p>

          {/* Available Colours */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Available Colours
              </span>
              <span className="text-xs font-semibold text-primary">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {FRAME_COLORS.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? 'border-primary bg-primary text-white shadow-sm'
                        : 'border-gold/30 bg-ivory text-primary hover:border-primary/50'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: color.swatch }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frame Specifications */}
          <div className="grid grid-cols-2 gap-3 mb-6 text-xs sm:text-sm">
            <div className="bg-ivory/90 border border-gold/25 p-3 rounded-2xl">
              <span className="text-muted block mb-0.5 text-xs">Frame Shape</span>
              <span className="font-semibold capitalize text-primary">
                {product.frameShape.replace('-', ' ')}
              </span>
            </div>
            <div className="bg-ivory/90 border border-gold/25 p-3 rounded-2xl">
              <span className="text-muted block mb-0.5 text-xs">Category</span>
              <span className="font-semibold capitalize text-primary">
                {product.category.replace('-', ' ')}
              </span>
            </div>
            <div className="bg-ivory/90 border border-gold/25 p-3 rounded-2xl">
              <span className="text-muted block mb-0.5 text-xs">Brand</span>
              <span className="font-semibold text-primary">
                {product.brand.trim().toLowerCase() === 'dey opticals' ? <BrandWordmark /> : product.brand}
              </span>
            </div>
            <div className="bg-ivory/90 border border-gold/25 p-3 rounded-2xl">
              <span className="text-muted block mb-0.5 text-xs">Availability</span>
              <span
                className={`font-semibold ${
                  product.stockCount > 0 ? 'text-emerald-600' : 'text-signature'
                }`}
              >
                {product.stockCount > 0 ? `${product.stockCount} In Stock` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Quantity + Wishlist + Actions */}
          <div className="space-y-3 mb-7">
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-ivory border border-gold/30 rounded-xl h-11">
                <button
                  type="button"
                  className="px-3.5 text-lg text-primary hover:text-signature"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center font-semibold text-sm text-primary">{quantity}</span>
                <button
                  type="button"
                  className="px-3.5 text-lg text-primary hover:text-signature"
                  onClick={() =>
                    setQuantity(Math.min(Math.max(1, product.stockCount), quantity + 1))
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1 h-11 text-sm sm:text-base font-semibold gap-2"
                onClick={handleAddToCart}
                disabled={product.stockCount === 0}
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </Button>

              <button
                type="button"
                onClick={toggleWishlist}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                  isWishlisted
                    ? 'border-signature bg-signature/10 text-signature'
                    : 'border-gold/35 bg-ivory text-primary hover:text-signature hover:border-signature/40'
                }`}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-signature' : ''}`} />
              </button>
            </div>

            <Button
              variant="promo"
              size="lg"
              className="w-full h-11 text-sm sm:text-base font-semibold gap-2"
              onClick={handleBuyNow}
              disabled={product.stockCount === 0}
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </Button>
          </div>

          {/* Key Features */}
          {product.features && product.features.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-sm text-primary mb-2.5">Key Features</h3>
              <ul className="space-y-1.5">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-muted text-xs sm:text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Trust Section */}
          <div className="grid grid-cols-3 gap-3 border-t border-gold/25 pt-5 mt-auto">
            <div className="flex flex-col items-center text-center gap-1.5">
              <ShieldCheck className="w-5 h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                1 Year
                <br />
                Warranty
              </span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <RefreshCcw className="w-5 h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                14 Day
                <br />
                Returns
              </span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5">
              <Truck className="w-5 h-5 text-gold" />
              <span className="text-[11px] font-medium text-primary leading-tight">
                Free
                <br />
                Shipping
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-8">
          <div className="gold-divider mb-6" />
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-primary mb-5">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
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
    </div>
  );
}
