import Link from 'next/link';
import Image from 'next/image';
import {
  Glasses,
  Sun,
  Eye,
  Baby,
  Monitor,
  BookOpen,
  Activity,
  Tag,
  Store,
  Home as HomeIcon,
  MessageCircle,
  Headset,
  Star,
  CheckCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProductCard } from '@/components/ui/ProductCard';
import { HomeHeroCarousel } from '@/components/home/HomeHeroCarousel';
import { SeniorEyeSpecialists } from '@/components/home/SeniorEyeSpecialists';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { createPublicClient } from '@/lib/supabase/public';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductDTO, ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

interface HomeCatalog {
  latest: ProductDTO[];
  newArrivals: ProductDTO[];
  specialOffers: ProductDTO[];
}

async function getHomeCatalog(): Promise<HomeCatalog> {
  try {
    const supabase = createPublicClient();
    const [latestRes, arrivalsRes, offersRes] = await Promise.all([
      supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8),
      supabase
        .from('products')
        .select('*')
        .eq('is_new_arrival', true)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('products')
        .select('*')
        .gt('discount_percent', 0)
        .order('created_at', { ascending: false })
        .limit(4),
    ]);

    if (latestRes.error) throw latestRes.error;

    const latest = ((latestRes.data as ProductRow[] | null) ?? []).map(mapProduct);
    const taggedArrivals = ((arrivalsRes.data as ProductRow[] | null) ?? []).map(mapProduct);
    const taggedOffers = ((offersRes.data as ProductRow[] | null) ?? []).map(mapProduct);

    return {
      latest,
      newArrivals: (taggedArrivals.length > 0 ? taggedArrivals : latest).slice(0, 4),
      specialOffers: (taggedOffers.length > 0 ? taggedOffers : latest).slice(0, 4),
    };
  } catch (error) {
    console.error('Failed to fetch homepage products:', error);
    return { latest: [], newArrivals: [], specialOffers: [] };
  }
}

export default async function Home() {
  const { latest, newArrivals, specialOffers } = await getHomeCatalog();

  const bestSellers = latest.slice(0, 4);

  const categories = [
    { name: 'Eyeglasses', icon: Glasses, href: '/products?category=eyeglasses' },
    { name: 'Sunglasses', icon: Sun, href: '/products?category=sunglasses' },
    { name: 'Contact Lenses', icon: Eye, href: '/products?category=contact-lenses' },
    { name: 'Kids Glasses', icon: Baby, href: '/products?category=kids-glasses' },
    { name: 'Computer', icon: Monitor, href: '/products?category=computer-glasses' },
    { name: 'Reading', icon: BookOpen, href: '/products?category=reading-glasses' },
    { name: 'Sports', icon: Activity, href: '/products?category=sports-glasses' },
    { name: 'Offers', icon: Tag, href: '/products?offer=true' },
  ];

  const shapes = [
    { label: 'Rectangle', slug: 'rectangle' },
    { label: 'Cat Eye', slug: 'cat-eye' },
    { label: 'Aviator', slug: 'aviator' },
    { label: 'Geometric', slug: 'geometric' },
    { label: 'Round', slug: 'round' },
    { label: 'Clubmaster', slug: 'clubmaster' },
    { label: 'Square', slug: 'square' },
  ];

  const customerGallery = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    src: `/customer${i + 1}.jpg`,
    alt: `Dey Opticals happy customer ${i + 1}`,
  }));

  const services = [
    {
      title: 'Visit Store',
      icon: Store,
      desc: 'Try 100+ frames in Beliatore',
      href: '/contact',
    },
    {
      title: 'Home Eye Test',
      icon: HomeIcon,
      desc: 'Certified optometrist at your doorstep',
      href: '/home-eye-test',
    },
    {
      title: 'WhatsApp Order',
      icon: MessageCircle,
      desc: 'Instant frame & lens help',
      href: 'https://wa.me/917551808245',
    },
    {
      title: 'Talk to Expert',
      icon: Headset,
      desc: 'Get prescription & fit advice',
      href: 'tel:07551808245',
    },
  ];

  const testimonials = [
    {
      id: 1,
      name: 'Avijit Ghorui',
      avatar: '/customer1.jpg',
      product: 'Dey Opticals',
      rating: 5,
      quote:
        "My glasses are made by my brother and the glasses are so good. I didn't face any problem for almost two years.",
    },
    {
      id: 2,
      name: 'Shubha Deep Das',
      avatar: '/customer2.jpg',
      product: 'Dey Opticals',
      rating: 5,
      quote:
        'My experience of this shop is too good and the behaviour and hospitality is next level. Rajdip Da is very sweet and humble.',
    },
    {
      id: 3,
      name: 'Sayan Acharya',
      avatar: '/customer3.jpg',
      product: 'Blue Cut Lens',
      rating: 5,
      quote:
        'Fully satisfied with their polite behaviour and service. Got my blue cut lens glasses and I am very happy with the quality.',
    },
  ];

  const renderServiceCard = (
    service: (typeof services)[number],
    key: string,
    compact = false,
    tabIndex?: number
  ) => {
    const Icon = service.icon;
    const external = service.href.startsWith('http') || service.href.startsWith('tel:');
    const cardBody = (
      <div
        className={`${
          compact ? 'w-[154px] p-3.5' : 'p-4 hover:bg-white/15 hover:border-gold/45'
        } h-full flex flex-col items-center text-center rounded-2xl bg-white/10 active:bg-white/20 border border-gold/25 transition-all`}
      >
        <Icon
          className={`${compact ? 'w-6 h-6 mb-2' : 'w-7 h-7 mb-2.5'} text-gold shrink-0`}
          strokeWidth={1.7}
        />
        <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-white mb-1`}>
          {service.title}
        </span>
        <span className={`${compact ? 'text-[11px] leading-snug' : 'text-xs'} text-white/80`}>
          {service.desc}
        </span>
      </div>
    );

    return external ? (
      <a
        key={key}
        href={service.href}
        target={service.href.startsWith('http') ? '_blank' : undefined}
        rel={service.href.startsWith('http') ? 'noopener noreferrer' : undefined}
        tabIndex={tabIndex}
        className={compact ? 'shrink-0' : undefined}
      >
        {cardBody}
      </a>
    ) : (
      <Link
        key={key}
        href={service.href}
        tabIndex={tabIndex}
        className={compact ? 'shrink-0' : undefined}
      >
        {cardBody}
      </Link>
    );
  };

  const renderProductGrid = (items: ProductDTO[], emptyLabel: string) => {
    if (items.length === 0) {
      return (
        <div className="liquid-glass rounded-3xl p-8 text-center">
          <p className="font-semibold text-primary mb-2">{emptyLabel}</p>
          <p className="text-xs sm:text-sm text-muted mb-5">
            Explore our full optical collection or book a Home Eye Test.
          </p>
          <Link href="/products">
            <Button variant="promo" size="sm" className="rounded-full px-6">
              Explore Collection
            </Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6">
        {items.map((product) => (
          <Link href={`/products/${product.slug}`} key={product.id} className="block h-full">
            <ProductCard
              id={product.id}
              slug={product.slug}
              brand={product.brand}
              name={product.name}
              price={product.price}
              mrp={product.mrp}
              image={product.images?.[0] || '/banner1.jpg'}
              discountPercent={product.discountPercent}
              frameShape={product.frameShape}
              description={product.description}
              badge={
                product.isNewArrival
                  ? 'NEW'
                  : product.stockCount < 10 && product.stockCount > 0
                  ? 'Few Left'
                  : ''
              }
            />
          </Link>
        ))}
      </div>
    );
  };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://deyopticals.com';
  const storeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Optician',
    name: 'Dey Opticals',
    url: siteUrl,
    telephone: '+91-7551808245',
    image: `${siteUrl}/banner1.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Stall No-15, Near Beliatore Gram Panchayat, Beliatore',
      addressLocality: 'Barjora',
      addressRegion: 'WB',
      postalCode: '722203',
      addressCountry: 'IN',
    },
    openingHours: 'Mo-Sa 08:30-20:00',
  };

  return (
    <div className="flex flex-col min-h-screen animate-fade-in">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
      />
      <h1 className="sr-only">
        Dey Opticals — Eyeglasses, Sunglasses, Contact Lenses and Eye Care
      </h1>
      {/* 2. Hero Promotional Banner (Swipeable Carousel) */}
      <HomeHeroCarousel />

      {/* 4. Shop by Category (Horizontally Scrollable Glass Cards) */}
      <section className="py-7 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="red-accent-bar mb-1.5" />
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-semibold text-primary hover:text-signature inline-flex items-center gap-1 transition-colors"
          >
            All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex overflow-x-auto pb-2 gap-2.5 sm:gap-3.5 snap-x scrollbar-hide md:grid md:grid-cols-4 lg:grid-cols-8">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={category.href}
                className="snap-start shrink-0 w-[96px] sm:w-[112px] md:w-auto"
              >
                <Card className="flex flex-col items-center justify-center p-3.5 sm:p-4 gap-2.5 border border-gold/25 hover:border-gold/60 hover:shadow-glass-lg glass-press h-full group">
                  <div className="w-11 h-11 rounded-2xl bg-soft group-hover:bg-signature/10 flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5 text-primary group-hover:text-signature transition-colors" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-center text-primary leading-tight">
                    {category.name}
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Popular Frame Shapes */}
      <section className="py-4 sm:py-6 container mx-auto px-3 sm:px-4 md:px-6">
        <h2 className="text-base sm:text-xl font-bold font-heading text-primary mb-3.5">
          Popular Frame Shapes
        </h2>
        <div className="flex overflow-x-auto pb-2 gap-2.5 snap-x scrollbar-hide">
          {shapes.map((shape) => (
            <Link
              key={shape.slug}
              href={`/products?shape=${shape.slug}`}
              className="snap-start shrink-0"
            >
              <div className="px-4 sm:px-5 py-2.5 liquid-glass border border-gold/25 rounded-full text-xs sm:text-sm font-semibold text-primary hover:bg-primary hover:text-white hover:border-primary transition-colors whitespace-nowrap glass-press">
                {shape.label}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="container mx-auto px-3 sm:px-4 md:px-6">
        <div className="gold-divider my-2" />
      </div>

      {/* 7. Best Selling Products */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex justify-between items-end mb-4 sm:mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
              Customer Favorites
            </p>
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              Best Selling Products
            </h2>
          </div>
          <Link href="/products" className="text-xs sm:text-sm text-signature font-semibold hover:text-primary transition-colors">
            View All
          </Link>
        </div>
        {renderProductGrid(bestSellers, 'Best sellers will appear here soon')}
      </section>

      <div className="container mx-auto px-3 sm:px-4 md:px-6">
        <div className="gold-divider my-2" />
      </div>

      {/* 8. New Arrivals */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex justify-between items-end mb-4 sm:mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
              Just Landed
            </p>
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              New Arrivals
            </h2>
          </div>
          <Link href="/products?sort=newest" className="text-xs sm:text-sm text-signature font-semibold hover:text-primary transition-colors">
            View All
          </Link>
        </div>
        {renderProductGrid(newArrivals, 'New arrivals coming soon')}
      </section>

      {/* 9. Special Offers */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="bg-primary liquid-glass-dark rounded-3xl p-5 sm:p-8 text-white mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-gold text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Limited Time Deals
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-heading">
              Special Offers on Designer Eyewear
            </h2>
            <p className="text-xs sm:text-sm text-white/75 mt-1">
              Save on curated eyeglasses, polarized sunglasses, and blue-light frames.
            </p>
          </div>
          <Link href="/products?offer=true" className="shrink-0">
            <Button variant="promo" size="md" className="rounded-full font-semibold w-full sm:w-auto px-6">
              Shop Offers
            </Button>
          </Link>
        </div>
        {renderProductGrid(specialOffers, 'Special offers updating soon')}
      </section>

      <div className="container mx-auto px-3 sm:px-4 md:px-6">
        <div className="gold-divider my-2" />
      </div>

      {/* 10. Consult Our Senior Eye Specialists */}
      <SeniorEyeSpecialists />

      <div className="container mx-auto px-3 sm:px-4 md:px-6">
        <div className="gold-divider my-2" />
      </div>

      {/* 11. At Your Service & Customer Testimonials */}
      <section className="py-8 sm:py-12 container mx-auto px-3 sm:px-4 md:px-6">
        {/* At Your Service */}
        <div className="bg-primary liquid-glass-dark rounded-3xl p-5 sm:p-8 text-white mb-8">
          <h3 className="text-lg sm:text-xl font-bold font-heading mb-4 text-center text-white">
            At Your Service
          </h3>

          {/* Mobile: Continuous single-row moving marquee */}
          <div className="md:hidden overflow-hidden">
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused]">
              {[0, 1].map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1 || undefined}
                  className="flex gap-3 pr-3 shrink-0"
                >
                  {services.map((service) =>
                    renderServiceCard(
                      service,
                      `${dupIndex}-${service.title}`,
                      true,
                      dupIndex === 1 ? -1 : undefined
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tablet 2x2 & Desktop 4-column grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((service) => renderServiceCard(service, `desk-${service.title}`))}
          </div>
        </div>

        {/* Customer Gallery */}
        <div className="mb-8">
          <div className="mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
              Happy Eyewear Family
            </p>
            <div className="red-accent-bar my-1.5" />
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              Customer Gallery
            </h2>
          </div>

          <div className="liquid-glass rounded-3xl p-3 sm:p-4 border border-gold/25 overflow-hidden">
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused]">
              {[0, 1].map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1 || undefined}
                  className="flex items-center gap-3 pr-3 shrink-0"
                >
                  {customerGallery.map((item) => (
                    <div
                      key={`${dupIndex}-${item.id}`}
                      className="relative w-[84px] h-[84px] sm:w-[116px] sm:h-[116px] rounded-2xl overflow-hidden bg-soft border border-gold/35 shadow-sm shrink-0 group"
                    >
                      <Image
                        src={item.src}
                        alt={dupIndex === 1 ? '' : item.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 640px) 96px, 128px"
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Customer Testimonials */}
        <h3 className="text-lg sm:text-xl font-bold font-heading text-primary mb-4 text-center">
          What Our Customers Say
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="p-5 flex flex-col gap-3 border border-gold/25">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-gold/40"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-primary truncate">
                        {testimonial.name}
                      </span>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </div>
                    <span className="text-[11px] text-muted block truncate">
                      Verified Buyer •{' '}
                      {testimonial.product === 'Dey Opticals' ? (
                        <BrandWordmark />
                      ) : (
                        testimonial.product
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < testimonial.rating ? 'fill-gold text-gold' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-muted text-xs sm:text-sm italic leading-relaxed">
                &quot;{testimonial.quote}&quot;
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
