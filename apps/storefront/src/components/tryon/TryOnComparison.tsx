"use client";

import React, { useState } from 'react';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { EyewearCanvas } from '@/components/tryon/EyewearCanvas';
import { Button } from '@/components/ui/Button';
import type {
  NormalizedLandmarkPoint,
  TryOnProduct,
} from '@/lib/tryon/types';

interface TryOnComparisonProps {
  faceSrc: string;
  landmarks: NormalizedLandmarkPoint[] | null;
  products: TryOnProduct[];
  initialLeftProductId: string;
  onBack: () => void;
  onAddToCart: (product: TryOnProduct) => void;
}

export const TryOnComparison: React.FC<TryOnComparisonProps> = ({
  faceSrc,
  landmarks,
  products,
  initialLeftProductId,
  onBack,
  onAddToCart,
}) => {
  const alternate = products.find((p) => p.id !== initialLeftProductId);
  const [leftId, setLeftId] = useState(initialLeftProductId);
  const [rightId, setRightId] = useState(alternate?.id || initialLeftProductId);

  const leftProduct = products.find((p) => p.id === leftId) || products[0];
  const rightProduct =
    products.find((p) => p.id === rightId) || products[0];

  const renderSlot = (
    slotLabel: string,
    selected: TryOnProduct | undefined,
    selectedId: string,
    onChangeId: (id: string) => void
  ) => {
    if (!selected) return null;
    return (
      <div className="liquid-glass rounded-2xl p-2.5 sm:p-3.5 border border-gold/30 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
            {slotLabel}
          </span>
          <span className="text-xs font-bold text-signature">
            ₹{selected.price.toLocaleString('en-IN')}
          </span>
        </div>

        <select
          value={selectedId}
          onChange={(e) => onChangeId(e.target.value)}
          aria-label={`Select ${slotLabel} frame`}
          className="w-full bg-white border border-gold/35 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-signature/25"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — ₹{p.price.toLocaleString('en-IN')}
            </option>
          ))}
        </select>

        <div className="relative aspect-[3/4] sm:aspect-square bg-slate-950/90 rounded-2xl overflow-hidden flex items-center justify-center p-1">
          <EyewearCanvas
            faceSrc={faceSrc}
            landmarks={landmarks}
            overlayUrl={selected.overlayUrl}
            poseConfig={{
              aspectRatio: selected.aspectRatio,
              scaleFactor: selected.scaleFactor,
              offsetX: selected.offsetX,
              offsetY: selected.offsetY,
            }}
          />
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => onAddToCart(selected)}
          className="w-full rounded-full gap-1.5 text-xs"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span className="truncate">Add {selected.name}</span>
        </Button>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gold/35 text-xs font-semibold text-primary hover:text-signature transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Try-On</span>
        </button>
        <p className="text-xs text-muted font-medium">
          Side-by-Side Frame Comparison
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 flex-1 overflow-y-auto pb-2">
        {renderSlot('Option A', leftProduct, leftId, setLeftId)}
        {renderSlot('Option B', rightProduct, rightId, setRightId)}
      </div>
    </div>
  );
};
