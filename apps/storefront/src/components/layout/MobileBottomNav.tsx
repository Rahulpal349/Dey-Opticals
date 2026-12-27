"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  LayoutGrid,
  User,
  Menu,
  X,
  Info,
  MessageSquare,
  MapPin,
  Shield,
  FileText,
  RefreshCcw,
  Truck,
  HelpCircle,
  MessageCircle,
  Phone,
  Eye,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { BrandWordmark } from '@/components/ui/BrandWordmark';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user } = useStore();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  const isProductDetail =
    pathname.startsWith('/products/') && pathname !== '/products';

  if (isProductDetail) {
    return null;
  }

  const isHome = pathname === '/';
  const isCollection = pathname.startsWith('/products');
  const isAccount =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/wishlist');

  const signInHref = mounted && user ? '/profile' : '/login';
  const signInLabel = mounted && user ? 'Account' : 'Sign In';

  const whatsappUrl =
    'https://wa.me/917551808245?text=' +
    encodeURIComponent("Hi, I'm interested in your eyewear collection");

  const moreLinks = [
    { name: 'About Us', href: '/about', icon: Info },
    { name: 'Home Eye Test', href: '/home-eye-test', icon: Eye },
    { name: 'Contact Us', href: '/contact', icon: MessageSquare },
    { name: 'FAQs', href: '/faq', icon: HelpCircle },
    { name: 'Shipping Policy', href: '/shipping-policy', icon: Truck },
    { name: 'Return & Refund Policy', href: '/return-policy', icon: RefreshCcw },
    { name: 'Privacy Policy', href: '/privacy-policy', icon: Shield },
    { name: 'Terms & Conditions', href: '/terms', icon: FileText },
  ];

  const tabClass = (active: boolean) =>
    `relative flex flex-col items-center justify-center gap-0.5 min-h-[50px] rounded-full px-1 transition-all duration-200 active:scale-95 ${
      active
        ? 'bg-signature/10 text-signature border border-signature/20'
        : 'text-primary hover:bg-ivory/80'
    }`;

  const iconClass = (active: boolean) =>
    `w-[18px] h-[18px] transition-transform duration-200 ${
      active ? 'text-signature scale-110' : 'text-primary'
    }`;

  return (
    <>
      <nav
        className="md:hidden fixed inset-x-2.5 z-50 pointer-events-none"
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        aria-label="Mobile navigation"
      >
        <div className="mx-auto max-w-[430px] pointer-events-auto liquid-glass-nav rounded-full p-1.5 grid grid-cols-4 gap-1">
          <Link href="/" className={tabClass(isHome && !moreOpen)}>
            <Home className={iconClass(isHome && !moreOpen)} strokeWidth={2} />
            <span className="text-[10px] font-semibold tracking-tight leading-tight">
              HOME
            </span>
            {isHome && !moreOpen && (
              <span className="w-4 h-0.5 rounded-full bg-signature mt-0.5" />
            )}
          </Link>

          <Link href="/products" className={tabClass(isCollection && !moreOpen)}>
            <LayoutGrid className={iconClass(isCollection && !moreOpen)} strokeWidth={2} />
            <span className="text-[10px] font-semibold tracking-tight leading-tight">
              COLLECTION
            </span>
            {isCollection && !moreOpen && (
              <span className="w-4 h-0.5 rounded-full bg-signature mt-0.5" />
            )}
          </Link>

          <Link href={signInHref} className={tabClass(isAccount && !moreOpen)}>
            <User className={iconClass(isAccount && !moreOpen)} strokeWidth={2} />
            <span className="text-[10px] font-semibold tracking-tight leading-tight uppercase">
              {signInLabel}
            </span>
            {isAccount && !moreOpen && (
              <span className="w-4 h-0.5 rounded-full bg-signature mt-0.5" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            className={tabClass(moreOpen)}
            aria-expanded={moreOpen}
            aria-controls="mobile-more-sheet"
          >
            <Menu className={iconClass(moreOpen)} strokeWidth={2} />
            <span className="text-[10px] font-semibold tracking-tight leading-tight">
              MORE
            </span>
            {moreOpen && (
              <span className="w-4 h-0.5 rounded-full bg-signature mt-0.5" />
            )}
          </button>
        </div>
      </nav>

      {/* Liquid Glass More Bottom Sheet */}
      {moreOpen && (
        <div
          id="mobile-more-sheet"
          className="md:hidden fixed inset-0 z-50 bg-primary/35 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="More options and store information"
        >
          <div
            className="w-full max-w-lg liquid-glass-strong rounded-t-3xl p-5 pb-safe max-h-[85vh] overflow-y-auto animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-gold/60 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold font-heading text-primary">
                  More from <BrandWordmark />
                </h2>
                <p className="text-xs text-muted">Store info, support &amp; policies</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="w-9 h-9 rounded-full bg-ivory flex items-center justify-center text-primary hover:text-signature active:scale-95 transition-all"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Store Address Card */}
            <div className="bg-white/90 border border-gold/35 rounded-2xl p-4 mb-4 space-y-2.5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-signature/10 text-signature flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-signature">
                    Store Address
                  </p>
                  <p className="text-sm font-semibold text-primary">
                    <BrandWordmark /> — Beliatore
                  </p>
                  <p className="text-xs text-muted leading-relaxed">
                    Stall No-15, Near Beliatore Gram Panchayat, Beliatore, Barjora, West Bengal 722203
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href="tel:07551808245"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-ivory border border-primary/15 text-xs font-semibold text-primary hover:border-primary/40"
                >
                  <Phone className="w-3.5 h-3.5" /> 075518 08245
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-primary text-white text-xs font-semibold shadow-sm hover:bg-signature transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Support
                </a>
              </div>
            </div>

            <div className="gold-divider mb-3" />

            {/* Navigation Links */}
            <div className="grid grid-cols-1 gap-1.5 mb-3">
              {moreLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center justify-between px-3.5 py-3 rounded-2xl bg-white/85 hover:bg-ivory border border-white hover:border-gold/35 transition-colors active:scale-[0.99] group"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-primary group-hover:text-signature transition-colors shrink-0" />
                      <span className="text-sm font-medium text-primary">{item.name}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted group-hover:text-signature transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
