import type { Metadata, Viewport } from 'next';
import { Poppins, Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { TrustBadges } from '@/components/layout/TrustBadges';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { CookieConsent } from '@/components/ui/CookieConsent';
import { Toaster } from 'react-hot-toast';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#151C30',
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://deyopticals.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Dey Opticals | Buy Premium Eyewear & Sunglasses in Kolkata, India',
  description:
    "Shop for the best premium eyeglasses, sunglasses, and contact lenses in India. Try it You'll like it. Get a free Home Eye Test today.",
  keywords: [
    'buy eyeglasses online Kolkata',
    'sunglasses online India',
    'contact lenses',
    'premium eyewear',
    'home eye test',
    'Dey Opticals',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Dey Opticals | Try it You'll like it",
    description:
      'Premium eyewear, sunglasses, and contact lenses in India. Get a free Home Eye Test today.',
    url: siteUrl,
    siteName: 'Dey Opticals',
    images: [
      {
        url: '/banner1.jpg',
        width: 1200,
        height: 630,
        alt: 'Dey Opticals Banner',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dey Opticals | Premium Eyewear & Sunglasses',
    description:
      'Shop eyeglasses, sunglasses, and contact lenses with Home Eye Test support.',
    images: ['/banner1.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.variable} ${inter.variable} font-body text-text bg-background antialiased flex flex-col min-h-screen`}
      >
        <Header />
        <TrustBadges />
        <main className="flex-grow pb-28 md:pb-0">{children}</main>
        <Footer />
        <MobileBottomNav />
        <WhatsAppButton />
        <CookieConsent />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            className: 'text-sm font-medium rounded-2xl shadow-glass bg-white text-primary border border-gold/30',
          }}
        />
      </body>
    </html>
  );
}
