import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'gold' | 'success' | 'destructive';
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  className = '',
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-primary text-white',
    gold: 'bg-gold text-primary border border-white/50 shadow-sm',
    success: 'bg-emerald-600 text-white',
    destructive: 'bg-signature text-white shadow-sm',
  };

  return (
    <div
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight transition-colors ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
