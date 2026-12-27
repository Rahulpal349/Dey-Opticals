"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingCart, User, X, ArrowRight } from 'lucide-react';
import { useStore } from '@/store/useStore';

export const Header: React.FC = () => {
  const router = useRouter();
  const { cart, wishlist, user, setUser } = useStore();
  const [mounted, setMounted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => {});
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

  const cartCount = mounted ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;
  const wishlistCount = mounted ? wishlist.length : 0;

  const navLinks = [
    { name: 'Eyeglasses', href: '/products?category=eyeglasses' },
    { name: 'Sunglasses', href: '/products?category=sunglasses' },
    { name: 'Contact Lenses', href: '/products?category=contact-lenses' },
    { name: 'Kids Glasses', href: '/products?category=kids-glasses' },
    { name: 'Offers', href: '/products?offer=true' },
  ];

  const quickTags = ['Aviator', 'Wayfarer', 'Blue Block', 'Cat Eye', 'Titanium'];

  return (
    <>
      <header className="sticky top-0 z-40 w-full liquid-glass border-b border-white/60">
        <div className="container mx-auto px-3 sm:px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Image
              src="/logo.png"
              alt="Dey Opticals Logo"
              width={32}
              height={32}
              className="rounded-full shrink-0 w-7 h-7 sm:w-8 sm:h-8 ring-1 ring-primary/10"
            />
            <span className="text-lg sm:text-xl md:text-2xl font-bold font-heading text-primary truncate">
              Dey Opticals
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-text hover:text-accent transition-colors whitespace-nowrap"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/70 active:scale-95 transition-all"
              aria-label="Search eyewear"
            >
              <Search className="w-5 h-5 text-primary" />
            </button>

            <Link
              href="/wishlist"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/70 active:scale-95 transition-all relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 text-primary" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-primary rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/70 active:scale-95 transition-all relative"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5 text-primary" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-primary rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>

            {mounted && user ? (
              <Link
                href="/profile"
                className="w-9 h-9 ml-0.5 flex items-center justify-center rounded-full bg-primary text-white text-sm font-bold shadow-sm hover:bg-primary/90 active:scale-95 transition-all"
                aria-label="My account"
              >
                {user.name.charAt(0).toUpperCase()}
              </Link>
            ) : (
              <Link
                href="/login"
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/70 active:scale-95 transition-all"
                aria-label="Sign in"
              >
                <User className="w-5 h-5 text-primary" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Glass Search Overlay */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 pt-16 sm:pt-20 animate-fade-in"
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
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Search Eyewear
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors"
                aria-label="Close search"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search frames, sunglasses, brands..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/85 border border-gray-200/80 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-4 rounded-2xl bg-primary text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all shrink-0"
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
                  className="px-3 py-1.5 rounded-full bg-white/80 border border-white text-xs font-medium text-primary hover:bg-primary hover:text-white transition-colors"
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
