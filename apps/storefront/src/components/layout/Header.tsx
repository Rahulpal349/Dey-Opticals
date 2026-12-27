"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Heart, X, ArrowRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { createClient } from '@/lib/supabase/client';
import { BrandWordmark } from '@/components/ui/BrandWordmark';

export const Header: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { wishlist, setUser } = useStore();
  const [mounted, setMounted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const syncSession = async () => {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          setUser(null);
          return;
        }

        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = await res.json();
        setUser(data.authenticated ? data.user : null);
      } catch {
        setUser(null);
      }
    };

    void syncSession();
  }, [setUser]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setIsSearchOpen(false);
    if (q) {
      router.push(`/products?search=${encodeURIComponent(q)}`);
    } else {
      router.push('/products');
    }
  };

  const wishlistCount = mounted ? wishlist.length : 0;

  const navLinks = [
    { name: 'Eyeglasses', href: '/products?category=eyeglasses' },
    { name: 'Sunglasses', href: '/products?category=sunglasses' },
    { name: 'Contact Lenses', href: '/products?category=contact-lenses' },
    { name: 'Kids Glasses', href: '/products?category=kids-glasses' },
    { name: 'Offers', href: '/products?offer=true', isOffer: true },
  ];

  const quickTags = ['Aviator', 'Wayfarer', 'Blue Block', 'Cat Eye', 'Titanium'];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-xl border-b border-gold/25 shadow-[0_4px_20px_rgba(21,28,48,0.05)]">
        <div className="container mx-auto px-3 sm:px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 group glass-press">
            <Image
              src="/logo.png"
              alt="Dey Opticals Logo"
              width={34}
              height={34}
              className="rounded-full shrink-0 w-8 h-8 ring-2 ring-gold/35 group-hover:ring-signature/60 transition-all"
            />
            <span className="text-lg sm:text-xl md:text-2xl font-bold font-heading text-primary tracking-tight truncate">
              <BrandWordmark />
            </span>
          </Link>

          {/* Desktop & Tablet Navigation */}
          <nav className="hidden md:flex items-center gap-3.5 lg:gap-6" aria-label="Primary navigation">
            {navLinks.map((link) => {
              const isCollectionActive = pathname === '/products' && link.name === 'Eyeglasses';
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative py-1 text-xs lg:text-sm font-medium transition-colors whitespace-nowrap group ${
                    link.isOffer
                      ? 'text-signature font-semibold hover:text-signature/80'
                      : isCollectionActive
                      ? 'text-primary font-semibold'
                      : 'text-primary hover:text-signature'
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-signature transition-transform duration-200 origin-left ${
                      isCollectionActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-full text-primary hover:bg-ivory hover:text-signature active:scale-95 transition-all"
              aria-label="Search eyewear"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/wishlist"
              className="w-10 h-10 flex items-center justify-center rounded-full text-primary hover:bg-ivory hover:text-signature active:scale-95 transition-all relative"
              aria-label="Wishlist"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  wishlistCount > 0 ? 'fill-signature text-signature' : ''
                }`}
              />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-signature rounded-full shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Glass Search Overlay */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/35 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 pt-16 sm:pt-20 animate-fade-in"
          onClick={() => setIsSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search Dey Opticals"
        >
          <div
            className="w-full max-w-xl liquid-glass-strong rounded-3xl p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-signature" />
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Search Eyewear
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-primary hover:bg-ivory hover:text-signature transition-colors"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="liquid-search rounded-2xl p-1.5 pl-3.5 flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-primary shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frames, sunglasses, brands..."
                className="flex-1 min-w-0 bg-transparent py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-primary text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-signature active:bg-signature/90 active:scale-95 transition-all shrink-0"
              >
                <span className="hidden sm:inline">Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {quickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    router.push(`/products?search=${encodeURIComponent(tag)}`);
                  }}
                  className="px-3 py-1.5 rounded-full bg-ivory border border-gold/30 text-xs font-medium text-primary hover:bg-signature hover:text-white hover:border-signature transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
