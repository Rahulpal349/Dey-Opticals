"use client";

import React from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import type { TryOnProduct } from '@/lib/tryon/types';

interface ProductFrameSelectorProps {
  products: TryOnProduct[];
  selectedProductId: string;
  selectedOverlayUrl: string | null;
  onSelectProduct: (product: TryOnProduct) => void;
  onSelectColorVariant?: (variantUrl: string, colorName: string) => void;
}

export const ProductFrameSelector: React.FC<ProductFrameSelectorProps> = ({
  products,
  selectedProductId,
  selectedOverlayUrl,
  onSelectProduct,
  onSelectColorVariant,
}) => {
  const activeProduct = products.find((p) => p.id === selectedProductId);
  const colorVariants = activeProduct?.colorVariants ?? [];

  if (products.length === 0) return null;

  return (
    <div className="space-y-2">
      {colorVariants.length > 0 && onSelectColorVariant && (
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-1">
          <span className="text-[11px] font-semibold text-muted uppercase tracking-wider shrink-0 mr-1">
            Variant:
          </span>
          {activeProduct?.overlayUrl && (
            <button
              type="button"
              onClick={() =>
                onSelectColorVariant(activeProduct.overlayUrl!, 'Default')
              }
              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                selectedOverlayUrl === activeProduct.overlayUrl
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white/90 text-primary border-gold/35 hover:border-primary/50'
              }`}
            >
              Default
            </button>
          )}
          {colorVariants.map((variant) => {
            const active = selectedOverlayUrl === variant.overlayUrl;
            return (
              <button
                key={`${variant.color}-${variant.overlayUrl}`}
                type="button"
                onClick={() =>
                  onSelectColorVariant(variant.overlayUrl, variant.color)
                }
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white/90 text-primary border-gold/35 hover:border-primary/50'
                }`}
              >
                {variant.color}
              </button>
            );
          })}
        </div>
      )}

      <div
        className="flex gap-2.5 overflow-x-auto pb-1 snap-x scrollbar-hide"
        role="listbox"
        aria-label="Select eyewear frame to try on"
      >
        {products.map((item) => {
          const isSelected = item.id === selectedProductId;
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectProduct(item)}
              className={`snap-start shrink-0 w-[142px] sm:w-[158px] text-left rounded-2xl p-2 transition-all border glass-press ${
                isSelected
                  ? 'bg-white border-signature ring-2 ring-signature/25 shadow-md'
                  : 'bg-white/85 border-gold/30 hover:border-primary/45'
              }`}
            >
              <div className="relative aspect-[16/10] w-full rounded-xl bg-white overflow-hidden mb-1.5 border border-soft">
                <Image
                  src={item.overlayUrl || item.thumbnail}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="158px"
                  className="object-contain p-1"
                />
                {isSelected && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-signature text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-primary line-clamp-1">
                {item.name}
              </p>
              <p className="text-xs font-bold text-signature mt-0.5">
                ₹{item.price.toLocaleString('en-IN')}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
