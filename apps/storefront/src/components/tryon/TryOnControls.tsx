"use client";

import React from 'react';
import {
  Camera,
  Download,
  Columns2,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TryOnControlsProps {
  canCapture: boolean;
  hasDownloadablePreview: boolean;
  canCompare: boolean;
  inStock: boolean;
  onCapture?: () => void;
  onDownload?: () => void;
  onCompare: () => void;
  onReset: () => void;
  onAddToCart: () => void;
}

export const TryOnControls: React.FC<TryOnControlsProps> = ({
  canCapture,
  hasDownloadablePreview,
  canCompare,
  inStock,
  onCapture,
  onDownload,
  onCompare,
  onReset,
  onAddToCart,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {canCapture && onCapture && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCapture}
            className="rounded-full gap-1.5 text-xs px-3.5"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Capture Photo</span>
          </Button>
        )}

        {hasDownloadablePreview && onDownload && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onDownload}
            className="rounded-full gap-1.5 text-xs px-3.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canCompare}
          onClick={onCompare}
          className="rounded-full gap-1.5 text-xs px-3.5"
        >
          <Columns2 className="w-3.5 h-3.5" />
          <span>Compare</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReset}
          className="rounded-full gap-1.5 text-xs px-3"
          aria-label="Reset preview"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </Button>
      </div>

      <Button
        type="button"
        variant="promo"
        size="sm"
        disabled={!inStock}
        onClick={onAddToCart}
        className="rounded-full gap-1.5 text-xs sm:text-sm font-semibold px-4 sm:px-5 ml-auto"
      >
        <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
      </Button>
    </div>
  );
};
