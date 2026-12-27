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
  ShieldCheck,
  Truck,
  RefreshCcw,
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProductCard } from '@/components/ui/ProductCard';
import { HomeSearchBar, HomeHeroCarousel } from '@/components/home/HomeHeroCarousel';
import { NewsletterForm } from '@/components/home/NewsletterForm';
import { createPublicClient } from '@/lib/supabase/public';
import { mapProduct } from '@/shared/lib/mappers';
import type { ProductDTO, ProductRow } from '@/shared/types/database';

export const dynamic = 'force-dynamic';

async function getHomeCatalog(): Promise<ProductDTO[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(16);

    if (error) throw error;
    return ((data as ProductRow[] | null) ?? []).map(mapProduct);
  } catch (error) {
    console.error('Failed to fetch homepage products:', error);
    return [];
  }
}

export default async function Home() {
  const allProducts = await getHomeCatalog();

  const bestSellers = allProducts.slice(0, 4);
  const newArrivalMatches = allProducts.filter((p) => p.isNewArrival);
  const newArrivals = (newArrivalMatches.length > 0 ? newArrivalMatches : allProducts).slice(0, 4);
  const specialOfferMatches = allProducts.filter((p) => p.discountPercent > 0);
  const specialOffers = (specialOfferMatches.length > 0 ? specialOfferMatches : allProducts).slice(0, 4);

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

  const featuredCollections = [
    {
      title: 'Signature Eyeglasses',
      subtitle: 'Titanium, acetate & featherlight everyday frames',
      image: '/banner1.jpg',
      href: '/products?category=eyeglasses',
      tag: 'Popular',
    },
    {
      title: 'Polarized Sunglasses',
      subtitle: '100% UV protection for sunny drives & outdoors',
      image: '/banner3.jpg',
      href: '/products?category=sunglasses',
      tag: 'UV400',
    },
    {
      title: 'Blue-Block Workwear',
      subtitle: 'Digital eye-strain relief for long screen hours',
      image: '/banner2.jpg',
      href: '/products?category=computer-glasses',
      tag: 'Screen Safe',
    },
  ];

  const whyChooseUs = [
    {
      title: 'Free Eye Test',
      desc: '12-step digital eye exam at home or in-store',
      icon: Eye,
    },
    {
      title: '1-Year Warranty',
      desc: 'Full frame & coating peace of mind',
      icon: ShieldCheck,
    },
    {
      title: '14-Day Returns',
      desc: 'Hassle-free exchanges on frames',
      icon: RefreshCcw,
    },
    {
      title: 'Fast Delivery',
      desc: 'Free shipping on orders above ₹2,000',
      icon: Truck,
    },
  ];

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

  const renderProductGrid = (items: ProductDTO[], emptyLabel: string) => {
    if (items.length === 0) {
      return (
        <div className="liquid-glass rounded-3xl p-8 text-center">
          <p className="font-semibold text-primary mb-2">{emptyLabel}</p>
          <p className="text-xs sm:text-sm text-gray-500 mb-5">
            Explore our full optical collection or book a Home Eye Test.
          </p>
          <Link href="/products">
            <Button size="sm" className="rounded-full px-6">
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
      {/* 2. Search Bar with Search Icon */}
      <HomeSearchBar />

      {/* 3. Hero Promotional Banner (Swipeable Carousel) */}
      <HomeHeroCarousel />

      {/* 4. Shop by Category (Horizontally Scrollable Glass Cards) */}
      <section className="py-7 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
            Shop by Category
          </h2>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-semibold text-primary/80 hover:text-accent inline-flex items-center gap-1"
          >
            All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex overflow-x-auto pb-2 gap-2.5 sm:gap-3.5 snap-x scrollbar-hide md:grid md:grid-cols-8">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={category.href}
                className="snap-start shrink-0 w-[96px] sm:w-[112px] md:w-auto"
              >
                <Card className="flex flex-col items-center justify-center p-3.5 sm:p-4 gap-2.5 hover:border-accent/60 hover:shadow-glass-lg glass-press h-full group">
                  <div className="w-11 h-11 rounded-2xl bg-primary/10 group-hover:bg-accent/15 flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5 text-primary group-hover:text-accent transition-colors" strokeWidth={1.75} />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-center text-text leading-tight">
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
              <div className="px-4 sm:px-5 py-2.5 liquid-glass rounded-full text-xs sm:text-sm font-semibold text-primary hover:bg-primary hover:text-white transition-colors whitespace-nowrap glass-press">
                {shape.label}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Featured Collections */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
            Featured Collections
          </h2>
          <Link href="/products" className="text-xs sm:text-sm font-semibold text-accent hover:underline">
            Explore
          </Link>
        </div>
        <div className="flex overflow-x-auto pb-2 gap-3.5 snap-x scrollbar-hide md:grid md:grid-cols-3">
          {featuredCollections.map((col) => (
            <Link
              key={col.title}
              href={col.href}
              className="snap-start shrink-0 w-[78vw] max-w-[300px] md:w-auto md:max-w-none group"
            >
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden shadow-glass border border-white/70">
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 768px) 78vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full liquid-glass-dark text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {col.tag}
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                  <h3 className="font-heading font-bold text-base sm:text-lg mb-0.5">
                    {col.title}
                  </h3>
                  <p className="text-xs text-gray-200 line-clamp-1">{col.subtitle}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Best Selling Products */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex justify-between items-end mb-4 sm:mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Customer Favorites
            </p>
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              Best Selling Products
            </h2>
          </div>
          <Link href="/products" className="text-xs sm:text-sm text-accent font-semibold hover:underline">
            View All
          </Link>
        </div>
        {renderProductGrid(bestSellers, 'Best sellers will appear here soon')}
      </section>

      {/* 8. New Arrivals */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="flex justify-between items-end mb-4 sm:mb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Just Landed
            </p>
            <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary">
              New Arrivals
            </h2>
          </div>
          <Link href="/products?sort=newest" className="text-xs sm:text-sm text-accent font-semibold hover:underline">
            View All
          </Link>
        </div>
        {renderProductGrid(newArrivals, 'New arrivals coming soon')}
      </section>

      {/* 9. Special Offers */}
      <section className="py-6 sm:py-10 container mx-auto px-3 sm:px-4 md:px-6">
        <div className="liquid-glass-dark rounded-3xl p-5 sm:p-8 text-white mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-accent text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Limited Time Deals
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-heading">
              Special Offers on Designer Eyewear
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-1">
              Save on curated eyeglasses, polarized sunglasses, and blue-light frames.
            </p>
          </div>
          <Link href="/products?offer=true" className="shrink-0">
            <Button variant="secondary" size="md" className="rounded-full font-semibold w-full sm:w-auto">
              Shop Offers
            </Button>
          </Link>
        </div>
        {renderProductGrid(specialOffers, 'Special offers updating soon')}
      </section>

      {/* 10. Why Choose Dey Opticals */}
      <section className="py-8 sm:py-12 container mx-auto px-3 sm:px-4 md:px-6">
        <h2 className="text-lg sm:text-2xl font-bold font-heading text-primary mb-5 text-center">
          Why Choose Dey Opticals
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-8">
          {whyChooseUs.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-4 sm:p-5 flex flex-col gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-sm sm:text-base text-primary">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>

        {/* At Your Service */}
        <div className="liquid-glass-dark rounded-3xl p-5 sm:p-8 text-white mb-8">
          <h3 className="text-lg sm:text-xl font-bold font-heading mb-4 text-center">
            At Your Service
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {services.map((service) => {
              const Icon = service.icon;
              const external = service.href.startsWith('http') || service.href.startsWith('tel:');
              const content = (
                <div className="h-full flex flex-col items-center text-center p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors">
                  <Icon className="w-7 h-7 text-accent mb-2.5" strokeWidth={1.6} />
                  <span className="text-sm font-semibold mb-1">{service.title}</span>
                  <span className="text-[11px] sm:text-xs text-gray-300">{service.desc}</span>
                </div>
              );
              return external ? (
                <a
                  key={service.title}
                  href={service.href}
                  target={service.href.startsWith('http') ? '_blank' : undefined}
                  rel={service.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {content}
                </a>
              ) : (
                <Link key={service.title} href={service.href}>
                  {content}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Customer Testimonials */}
        <h3 className="text-lg sm:text-xl font-bold font-heading text-primary mb-4 text-center">
          What Our Customers Say
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="p-5 flex flex-col gap-3">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-white"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-text truncate">
                        {testimonial.name}
                      </span>
                      <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    </div>
                    <span className="text-[11px] text-gray-500 block truncate">
                      Verified Buyer • {testimonial.product}
                    </span>
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < testimonial.rating ? 'fill-accent text-accent' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 text-xs sm:text-sm italic leading-relaxed">
                &quot;{testimonial.quote}&quot;
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 11. Store Information & Contact Section */}
      <section className="py-6 sm:py-12 container mx-auto px-3 sm:px-4 md:px-6 mb-4">
        <div className="liquid-glass rounded-3xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
              Visit Our Store
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-primary">
              Dey Opticals — Beliatore
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p>
                  Stall No-15, Near Beliatore Gram Panchayat, Beliatore, Barjora, West Bengal 722203
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <a href="tel:07551808245" className="font-semibold text-primary hover:underline">
                  075518 08245
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <p>Monday – Saturday: 8:30 AM – 8:00 PM</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href="/home-eye-test">
                <Button size="sm" className="rounded-full font-semibold">
                  Book Home Eye Test
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="sm" variant="outline" className="rounded-full font-semibold">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-white/70 border border-white rounded-2xl p-5 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold font-heading text-primary mb-2">
              Join the Dey Opticals Family
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-4">
              Get 10% off your first order and honest updates on new eyewear arrivals.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
