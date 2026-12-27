import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--brand-navy-rgb) / <alpha-value>)',
        signature: 'rgb(var(--brand-red-rgb) / <alpha-value>)',
        gold: 'rgb(var(--brand-gold-rgb) / <alpha-value>)',
        accent: 'rgb(var(--brand-gold-rgb) / <alpha-value>)',
        ivory: 'rgb(var(--surface-ivory-rgb) / <alpha-value>)',
        soft: 'rgb(var(--surface-grey-rgb) / <alpha-value>)',
        background: 'rgb(var(--surface-ivory-rgb) / <alpha-value>)',
        text: 'rgb(var(--brand-navy-rgb) / <alpha-value>)',
        muted: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['var(--font-poppins)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 28px rgba(21, 28, 48, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.88)',
        'glass-lg': '0 16px 44px rgba(21, 28, 48, 0.13), inset 0 1px 0 rgba(255, 255, 255, 0.92)',
        'glass-nav': '0 12px 36px rgba(21, 28, 48, 0.16), 0 2px 8px rgba(21, 28, 48, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.96)',
      },
    },
  },
  plugins: [],
};
export default config;
