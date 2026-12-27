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
        primary: '#121a2f',
        accent: '#D4A94A',
        background: '#F6F7FB',
        text: '#1E293B',
      },
      fontFamily: {
        heading: ['var(--font-poppins)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(18, 26, 47, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        'glass-lg': '0 16px 48px rgba(18, 26, 47, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        'glass-nav': '0 12px 40px rgba(18, 26, 47, 0.18), 0 2px 8px rgba(18, 26, 47, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      },
    },
  },
  plugins: [],
};
export default config;
