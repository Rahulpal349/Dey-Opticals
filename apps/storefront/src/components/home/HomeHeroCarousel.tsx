"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TextSlide {
  kind: 'text';
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
}

interface ArtworkSlide {
  kind: 'artwork';
  id: string;
  title: string;
  mobileImage: string;
  desktopImage: string;
  href: string;
}

type HeroSlide = TextSlide | ArtworkSlide;

const HERO_SLIDES: HeroSlide[] = [
  {
    kind: 'text',
    id: 'collection-2026',
    eyebrow: 'New Collection 2026',
    title: 'Clear Vision, Stylish Frames',
    subtitle: 'Handpicked eyeglasses and sunglasses crafted for everyday clarity.',
    image: '/banner1.jpg',
    primaryCta: { label: 'Shop Now', href: '/products' },
    secondaryCta: { label: 'Book Eye Test', href: '/home-eye-test' },
  },
  {
    kind: 'artwork',
    id: 'brand-showcase',
    title: 'Dey Opticals — Clear Vision, Brighter Tomorrow',
    mobileImage: '/banner-mobile-2.webp',
    desktopImage: '/banner-desktop-2.webp',
    href: '/products',
  },
  {
    kind: 'artwork',
    id: 'eyewear-collection-showcase',
    title: 'Dey Opticals — Complete Eyewear & Lens Collection',
    mobileImage: '/banner-mobile-3.webp',
    desktopImage: '/banner-desktop-3.webp',
    href: '/products',
  },
  {
    kind: 'artwork',
    id: 'lifestyle-showcase',
    title: 'Dey Opticals — Premium Eyewear for Every Lifestyle',
    mobileImage: '/banner-mobile-4.webp',
    desktopImage: '/banner-desktop-4.webp',
    href: '/products',
  },
];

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
      <div className="relative rounded-3xl overflow-hidden shadow-glass-lg border border-gold/30">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className="relative w-full shrink-0 snap-start aspect-square md:aspect-[127/55] flex items-end sm:items-center"
            >
              {slide.kind === 'artwork' ? (
                <Link
                  href={slide.href}
                  aria-label={slide.title}
                  className="relative block w-full h-full group overflow-hidden"
                >
                  <Image
                    src={slide.mobileImage}
                    alt={slide.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 767px) 96vw, 1px"
                    className="object-cover md:hidden"
                  />
                  <Image
                    src={slide.desktopImage}
                    alt={slide.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 1280px) 96vw, 1280px"
                    className="hidden md:block object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                  />
                </Link>
              ) : (
                <div className="relative w-full h-full flex items-end sm:items-center">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 768px) 96vw, 1280px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/55 to-primary/15 sm:bg-gradient-to-r sm:from-primary/92 sm:via-primary/58 sm:to-transparent" />

                  <div className="relative z-10 w-full p-4 pb-10 sm:p-10 md:px-14 md:py-8 lg:p-14 sm:pb-12">
                    <div className="max-w-xl">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-dark text-gold text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-2 sm:mb-3">
                        <Sparkles className="w-3.5 h-3.5" />
                        {slide.eyebrow}
                      </span>
                      <h1 className="text-xl sm:text-4xl lg:text-5xl font-bold font-heading text-white mb-1.5 sm:mb-4 leading-tight">
                        {slide.title}
                      </h1>
                      <p className="text-xs sm:text-base md:text-lg text-white/85 mb-4 sm:mb-6 max-w-md">
                        {slide.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        <Link href={slide.primaryCta.href}>
                          <Button
                            variant="promo"
                            size="sm"
                            className="sm:h-10 sm:px-7 font-semibold px-4 rounded-full"
                          >
                            {slide.primaryCta.label}
                          </Button>
                        </Link>
                        <Link href={slide.secondaryCta.href}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="sm:h-10 sm:px-6 font-semibold px-4 rounded-full bg-white/15 text-white border-white/60 hover:bg-white hover:text-primary backdrop-blur-md"
                          >
                            {slide.secondaryCta.label}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Desktop Arrows */}
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full liquid-glass-dark text-white items-center justify-center hover:border-gold/60 transition-colors"
          aria-label="Previous promotional banner"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full liquid-glass-dark text-white items-center justify-center hover:border-gold/60 transition-colors"
          aria-label="Next promotional banner"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-glass-dark">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                activeIndex === idx ? 'w-6 bg-signature' : 'w-1.5 bg-white/50'
              }`}
              aria-label={`View banner ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
