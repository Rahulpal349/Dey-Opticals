import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'promo' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-150 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-primary text-white hover:bg-primary/90 focus:ring-primary/35 shadow-sm',
    promo: 'bg-signature text-white hover:bg-signature/90 focus:ring-signature/35 shadow-sm',
    secondary: 'bg-white text-primary border border-primary hover:bg-ivory focus:ring-primary/30',
    outline: 'border border-primary/85 text-primary bg-white/95 hover:bg-ivory focus:ring-primary/30',
  };

  const sizes = {
    sm: 'h-9 px-3 text-xs sm:text-sm',
    md: 'h-10 px-4 py-2 text-sm',
    lg: 'h-11 px-6 sm:px-8 text-sm sm:text-base font-semibold',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
