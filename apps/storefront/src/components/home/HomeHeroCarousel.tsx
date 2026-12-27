"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const HERO_SLIDES = [
  {
    id: 'collection-2026',
    eyebrow: 'New Collection 2026',
    title: 'Clear Vision, Stylish Frames',
    subtitle: 'Handpicked eyeglasses and sunglasses crafted for everyday clarity.',
    image: '/banner1.jpg',
    primaryCta: { label: 'Shop Now', href: '/products' },
    secondaryCta: { label: 'Book Eye Test', href: '/home-eye-test' },
  },
  {
    id: 'blue-block',
    eyebrow: 'Digital Eye Protection',
    title: 'Blue Block Pro Lenses',
    subtitle: 'Featherlight TR90 and titanium frames built to cut screen strain.',
    image: '/banner2.jpg',
    primaryCta: { label: 'Computer Glasses', href: '/products?category=computer-glasses' },
    secondaryCta: { label: 'Explore Offers', href: '/products?offer=true' },
  },
  {
    id: 'sun-edit',
    eyebrow: '100% UV Protection',
    title: 'Signature Sun Edit',
    subtitle: 'Polarized aviators and timeless wayfarers ready for bright days.',
    image: '/banner3.jpg',
    primaryCta: { label: 'Shop Sunglasses', href: '/products?category=sunglasses' },
    secondaryCta: { label: 'Visit Store', href: '/contact' },
  },
];

export const HomeSearchBar: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <section className="container mx-auto px-3 sm:px-4 md:px-6 pt-3 sm:pt-4">
      <form
        onSubmit={handleSubmit}
        className="liquid-glass rounded-2xl p-1.5 pl-3.5 flex items-center gap-2"
        role="search"
        aria-label="Search eyewear catalog"
      >
        <Search className="w-4 h-4 text-primary/70 shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search frames, sunglasses, Ray-Ban..."
          className="flex-1 min-w-0 bg-transparent text-sm text-text placeholder:text-gray-500 focus:outline-none py-2"
        />
        <button
          type="submit"
          className="h-9 px-3.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-semibold flex items-center gap-1 hover:bg-primary/90 active:scale-95 transition-all shrink-0"
          aria-label="Submit search"
        >
          <span>Search</span>
          <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
        </button>
      </form>
    </section>
  );
};

export const HomeHeroCarousel: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToSlide = (index: number) => {
    const wrapped = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    setActiveIndex(wrapped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: wrapped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    if (!trackRef.current || trackRef.current.clientWidth === 0) return;
    const idx = Math.round(trackRef.current.scrollLeft / trackRef.current.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < HERO_SLIDES.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <section className="container mx-auto px-3 sm:px-4 md:px-6 pt-3 sm:pt-5">
      <div className="relative rounded-3xl overflow-hidden shadow-glass-lg border border-white/60">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className="relative w-full shrink-0 snap-start min-h-[340px] sm:min-h-[420px] md:min-h-[480px] flex items-end sm:items-center"
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={idx === 0}
                sizes="(max-width: 768px) 96vw, 1280px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/20 sm:bg-gradient-to-r sm:from-slate-950/88 sm:via-slate-950/55 sm:to-transparent" />

              <div className="relative z-10 w-full p-5 sm:p-10 md:p-14 pb-11 sm:pb-12">
                <div className="max-w-xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-dark text-accent text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-3">
                    <Sparkles className="w-3.5 h-3.5" />
                    {slide.eyebrow}
                  </span>
                  <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold font-heading text-white mb-2.5 sm:mb-4 leading-tight">
                    {slide.title}
                  </h1>
                  <p className="text-xs sm:text-base md:text-lg text-gray-200 mb-5 sm:mb-7 max-w-md">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-2.5 sm:gap-3">
                    <Link href={slide.primaryCta.href}>
                      <Button size="md" className="font-semibold px-5 sm:px-7 rounded-full">
                        {slide.primaryCta.label}
                      </Button>
                    </Link>
                    <Link href={slide.secondaryCta.href}>
                      <Button
                        variant="outline"
                        size="md"
                        className="font-semibold px-4 sm:px-6 rounded-full bg-white/15 text-white border-white/60 hover:bg-white hover:text-primary backdrop-blur-md"
                      >
                        {slide.secondaryCta.label}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Arrows */}
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full liquid-glass-dark text-white items-center justify-center hover:bg-white/25 transition-colors"
          aria-label="Previous promotional banner"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full liquid-glass-dark text-white items-center justify-center hover:bg-white/25 transition-colors"
          aria-label="Next promotional banner"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-glass-dark">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                activeIndex === idx ? 'w-6 bg-accent' : 'w-1.5 bg-white/50'
              }`}
              aria-label={`View banner ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
