import React from 'react';

interface PriceTagProps {
  price: number;
  mrp?: number;
  size?: 'md' | 'lg';
  className?: string;
}

export const PriceTag: React.FC<PriceTagProps> = ({
  price,
  mrp,
  size = 'md',
  className = '',
}) => {
  const priceClasses =
    size === 'lg'
      ? 'text-3xl sm:text-4xl font-extrabold text-primary tracking-tight'
      : 'text-lg sm:text-xl font-extrabold text-primary';

  const mrpClasses =
    size === 'lg'
      ? 'text-base sm:text-lg text-muted line-through font-medium'
      : 'text-xs sm:text-sm text-muted line-through';

  return (
    <div className={`flex items-baseline flex-wrap gap-2 ${className}`}>
      <span className={priceClasses}>₹{price.toLocaleString('en-IN')}</span>
      {mrp && mrp > price && (
        <span className={mrpClasses}>₹{mrp.toLocaleString('en-IN')}</span>
      )}
    </div>
  );
};
