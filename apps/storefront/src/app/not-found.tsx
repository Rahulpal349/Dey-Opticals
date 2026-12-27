import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[68vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-20 h-20 liquid-glass rounded-full flex items-center justify-center mb-5">
        <Search className="w-9 h-9 text-gray-400" />
      </div>

      <h1 className="text-3xl sm:text-5xl font-bold font-heading text-primary mb-3">
        Page Not Found
      </h1>

      <p className="text-sm sm:text-base text-gray-500 mb-7 max-w-md">
        We couldn&apos;t find the page you&apos;re looking for. It might have been moved, deleted, or never existed.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none justify-center">
        <Link href="/">
          <Button size="lg" className="w-full sm:w-auto rounded-full px-7">
            Back to Home
          </Button>
        </Link>
        <Link href="/products">
          <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-full px-7">
            Browse Products
          </Button>
        </Link>
      </div>
    </div>
  );
}
