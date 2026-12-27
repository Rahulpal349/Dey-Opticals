import React from 'react';

interface PriceTagProps {
  price: number;
  mrp?: number;
  className?: string;
}

export const PriceTag: React.FC<PriceTagProps> = ({ price, mrp, className = '' }) => {
  return (
    <div className={`flex items-baseline flex-wrap gap-1.5 ${className}`}>
      <span className="text-base sm:text-lg font-bold text-primary">
        ₹{price.toLocaleString('en-IN')}
      </span>
      {mrp && mrp > price && (
        <span className="text-[11px] sm:text-xs text-gray-500 line-through">
          ₹{mrp.toLocaleString('en-IN')}
        </span>
      )}
    </div>
  );
};
