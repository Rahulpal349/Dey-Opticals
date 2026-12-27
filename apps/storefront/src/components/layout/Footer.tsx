import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Phone, Clock, MessageCircle, Mail } from 'lucide-react';
import { BrandWordmark } from '@/components/ui/BrandWordmark';

export const Footer: React.FC = () => {
  const whatsappUrl =
    'https://wa.me/917551808245?text=' +
    encodeURIComponent("Hi, I'm interested in your eyewear collection");

  return (
    <footer className="hidden md:block bg-ivory pt-16 pb-8 border-t border-gold/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Logo & Description */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Dey Opticals Logo"
                width={34}
                height={34}
                className="rounded-full ring-2 ring-gold/35"
              />
              <span className="font-heading text-2xl font-bold text-primary">
                <BrandWordmark />
              </span>
            </div>
            <p className="text-muted text-sm leading-relaxed">
              Caring for your eyes with quality and trust
            </p>
            <div className="flex gap-3 mt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white border border-gold/35 flex items-center justify-center text-primary hover:text-signature hover:border-signature transition-colors"
                aria-label="Chat on WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="tel:07551808245"
                className="w-9 h-9 rounded-full bg-white border border-gold/35 flex items-center justify-center text-primary hover:text-signature hover:border-signature transition-colors"
                aria-label="Call Dey Opticals"
              >
                <Phone className="w-4 h-4" />
              </a>
              <Link
                href="/contact"
                className="w-9 h-9 rounded-full bg-white border border-gold/35 flex items-center justify-center text-primary hover:text-signature hover:border-signature transition-colors"
                aria-label="Contact Dey Opticals"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-primary">
              Shop
            </h3>
            <ul className="space-y-3">
              {[
                { name: 'Eyeglasses', href: '/products?category=eyeglasses' },
                { name: 'Sunglasses', href: '/products?category=sunglasses' },
                { name: 'Contact Lenses', href: '/products?category=contact-lenses' },
                { name: 'Kids Glasses', href: '/products?category=kids-glasses' },
                { name: 'Offers', href: '/products?offer=true' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-muted hover:text-signature transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-primary">
              Support
            </h3>
            <ul className="space-y-3">
              {[
                { name: 'My Account', href: '/profile' },
                { name: 'Sign In / Register', href: '/login' },
                { name: 'About Us', href: '/about' },
                { name: 'FAQ', href: '/faq' },
                { name: 'Shipping Policy', href: '/shipping-policy' },
                { name: 'Returns & Exchanges', href: '/return-policy' },
                { name: 'Track Order', href: '/orders' },
                { name: 'Home Eye Test', href: '/home-eye-test' },
                { name: 'Contact Us', href: '/contact' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-muted hover:text-signature transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-primary">
              Locations
            </h3>
            <div className="flex flex-col gap-4">
              <div className="flex gap-3 items-start text-sm text-muted">
                <MapPin className="text-signature w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-primary font-medium">Main Store</p>
                  <p>
                    Stall No-15, Near Beliatore Gram Panchayat,
                    <br />
                    Beliatore, Barjora, West Bengal 722203
                  </p>
                </div>
              </div>
              <div className="flex gap-3 items-start text-sm text-muted">
                <Phone className="text-signature w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-primary font-medium">Call Us</p>
                  <a href="tel:07551808245" className="hover:text-signature transition-colors">
                    075518 08245
                  </a>
                </div>
              </div>
              <div className="flex gap-3 items-start text-sm text-muted">
                <Clock className="text-gold w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-primary font-medium">Hours</p>
                  <p>Mon - Sat: 8:30am - 8:00pm</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="gold-divider mb-6" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted text-sm">
            © {new Date().getFullYear()} <BrandWordmark />. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/privacy-policy"
              className="text-muted hover:text-signature text-sm transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-muted hover:text-signature text-sm transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
