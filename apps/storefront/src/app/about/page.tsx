import React from 'react';
import Link from 'next/link';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { MapPin, Phone, Clock, Eye, ShieldCheck, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <PolicyLayout title={<>About <BrandWordmark /></>}>
      <p className="lead text-gray-700">
        <BrandWordmark /> is dedicated to bringing precision eye care, authentic eyewear, and transparent pricing to every customer — both in-store at Beliatore and online across India.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-8 not-prose">
        <div className="liquid-glass rounded-2xl p-5">
          <Eye className="w-6 h-6 text-primary mb-2" />
          <h3 className="font-heading font-semibold text-primary mb-1">Certified Eye Care</h3>
          <p className="text-xs text-gray-600">Digital 12-step vision testing in-store and via Home Eye Test bookings.</p>
        </div>
        <div className="liquid-glass rounded-2xl p-5">
          <Sparkles className="w-6 h-6 text-accent mb-2" />
          <h3 className="font-heading font-semibold text-primary mb-1">Curated Frames</h3>
          <p className="text-xs text-gray-600">Handpicked eyeglasses, sunglasses, blue-cut computer glasses, and lenses.</p>
        </div>
        <div className="liquid-glass rounded-2xl p-5">
          <ShieldCheck className="w-6 h-6 text-primary mb-2" />
          <h3 className="font-heading font-semibold text-primary mb-1">1-Year Warranty</h3>
          <p className="text-xs text-gray-600">Every purchase is backed by 14-day easy returns and frame warranty support.</p>
        </div>
      </div>

      <h3>Visit Our Flagship Store</h3>
      <div className="not-prose liquid-glass rounded-2xl p-5 space-y-3 text-sm text-gray-700">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-primary"><BrandWordmark /> — Beliatore</p>
            <p>Stall No-15, Near Beliatore Gram Panchayat, Beliatore, Barjora, West Bengal 722203</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="w-5 h-5 text-primary shrink-0" />
          <a href="tel:07551808245" className="font-medium text-primary hover:underline">
            075518 08245
          </a>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-primary shrink-0" />
          <span>Monday – Saturday: 8:30 AM – 8:00 PM</span>
        </div>
      </div>

      <div className="not-prose mt-8 flex flex-wrap gap-3">
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full bg-primary text-white px-6 py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Browse Collection
        </Link>
        <Link
          href="/home-eye-test"
          className="inline-flex items-center justify-center rounded-full border border-primary text-primary px-6 py-2.5 text-sm font-semibold hover:bg-primary/5 transition-colors"
        >
          Book Home Eye Test
        </Link>
      </div>
    </PolicyLayout>
  );
}
