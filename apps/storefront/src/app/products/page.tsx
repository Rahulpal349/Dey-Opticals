"use client";

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import type { ProductDTO } from '@/shared/types/database';

const CATEGORIES = [
  { id: 'eyeglasses', label: 'Eyeglasses' },
  { id: 'sunglasses', label: 'Sunglasses' },
  { id: 'contact-lenses', label: 'Contact Lenses' },
  { id: 'kids-glasses', label: 'Kids Glasses' },
  { id: 'computer-glasses', label: 'Computer Glasses' },
  { id: 'reading-glasses', label: 'Reading Glasses' },
  { id: 'sports-glasses', label: 'Sports Glasses' },
];

const SHAPES = ['rectangle', 'cat-eye', 'aviator', 'geometric', 'round', 'clubmaster', 'square'];

function ProductsCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const initialCategory = searchParams.get('category');
  const initialShape = searchParams.get('shape');
  const [categories, setCategories] = useState<string[]>(
    initialCategory ? initialCategory.split(',').filter(Boolean) : []
  );
  const [shapes, setShapes] = useState<string[]>(
    initialShape ? initialShape.split(',').filter(Boolean) : []
  );
  const [onOffer, setOnOffer] = useState(searchParams.get('offer') === 'true');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Sync URL query params when navigating via Header / Bottom Nav / Search
  useEffect(() => {
    const cat = searchParams.get('category');
    const shp = searchParams.get('shape');
    const off = searchParams.get('offer') === 'true';
    const q = searchParams.get('search') || '';
    const srt = searchParams.get('sort') || 'newest';

    setCategories(cat ? cat.split(',').filter(Boolean) : []);
    setShapes(shp ? shp.split(',').filter(Boolean) : []);
    setOnOffer(off);
    setSearchTerm(q);
    setSort(srt);
    setPage(1);
  }, [searchParams]);

  const fetchProducts = useCallback(
    async (isReset: boolean) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categories.length) params.set('category', categories.join(','));
        if (shapes.length) params.set('shape', shapes.join(','));
        if (onOffer) params.set('offer', 'true');
        if (searchTerm.trim()) params.set('search', searchTerm.trim());
        if (sort) params.set('sort', sort);
        params.set('page', page.toString());

        const res = await fetch(`/api/products?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();

        if (isReset) {
          setProducts(data.products ?? []);
        } else {
          setProducts((prev) => [...prev, ...(data.products ?? [])]);
        }
        setTotalPages(data.totalPages ?? 1);
        setTotal(data.total ?? 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [categories, shapes, onOffer, searchTerm, sort, page]
  );

  useEffect(() => {
    fetchProducts(page === 1);
  }, [fetchProducts, page]);

  const pushUrlParams = (
    nextCategories: string[],
    nextShapes: string[],
    nextOffer: boolean,
    nextSearch: string,
    nextSort: string
  ) => {
    const params = new URLSearchParams();
    if (nextCategories.length) params.set('category', nextCategories.join(','));
    if (nextShapes.length) params.set('shape', nextShapes.join(','));
    if (nextOffer) params.set('offer', 'true');
    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextSort !== 'newest') params.set('sort', nextSort);
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : '/products', { scroll: false });
  };

  const handleCategoryChange = (cat: string) => {
    const next = categories.includes(cat)
      ? categories.filter((c) => c !== cat)
      : [...categories, cat];
    setCategories(next);
    setPage(1);
    pushUrlParams(next, shapes, onOffer, searchTerm, sort);
  };

  const handleQuickCollection = (cat: string | null, offerFlag = false) => {
    const nextCategories = cat ? [cat] : [];
    setCategories(nextCategories);
    setOnOffer(offerFlag);
    setPage(1);
    pushUrlParams(nextCategories, shapes, offerFlag, searchTerm, sort);
  };

  const handleShapeChange = (shape: string) => {
    const next = shapes.includes(shape)
      ? shapes.filter((s) => s !== shape)
      : [...shapes, shape];
    setShapes(next);
    setPage(1);
    pushUrlParams(categories, next, onOffer, searchTerm, sort);
  };

  const clearAllFilters = () => {
    setCategories([]);
    setShapes([]);
    setOnOffer(false);
    setSearchTerm('');
    setSort('newest');
    setPage(1);
    router.replace('/products', { scroll: false });
  };

  const FilterSidebar = () => (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-semibold mb-3 text-base text-primary">Categories</h3>
        <div className="flex flex-col gap-2">
          {CATEGORIES.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2.5 cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={categories.includes(cat.id)}
                onChange={() => handleCategoryChange(cat.id)}
                className="w-4 h-4 accent-signature rounded border-gray-300 focus:ring-signature"
              />
              <span className="text-sm text-primary/90">{cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3 text-base text-primary">Frame Shape</h3>
        <div className="flex flex-col gap-2">
          {SHAPES.map((shape) => (
            <label key={shape} className="flex items-center gap-2.5 cursor-pointer capitalize py-0.5">
              <input
                type="checkbox"
                checked={shapes.includes(shape)}
                onChange={() => handleShapeChange(shape)}
                className="w-4 h-4 accent-signature rounded border-gray-300 focus:ring-signature"
              />
              <span className="text-sm text-primary/90">{shape.replace('-', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={onOffer}
            onChange={() => {
              const next = !onOffer;
              setOnOffer(next);
              setPage(1);
              pushUrlParams(categories, shapes, next, searchTerm, sort);
            }}
            className="w-4 h-4 accent-signature rounded border-gray-300 focus:ring-signature"
          />
          <span className="font-semibold text-sm text-signature">On Offer Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-3 sm:px-4 md:px-6 py-5 sm:py-8 min-h-screen animate-fade-in">
      {/* Header + Search + Controls */}
      <div className="flex flex-col gap-3.5 mb-5 sm:mb-7">
        <div className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <div className="red-accent-bar mb-1.5" />
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary">
              Our Collection
            </h1>
            <p className="text-xs sm:text-sm text-muted">
              {total} {total === 1 ? 'frame' : 'frames'} available
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end min-w-0">
            <select
              className="flex-1 sm:flex-initial min-w-0 max-w-full liquid-glass rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-primary border border-gold/30 focus:outline-none focus:ring-2 focus:ring-signature/20"
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSort(nextSort);
                setPage(1);
                pushUrlParams(categories, shapes, onOffer, searchTerm, nextSort);
              }}
              aria-label="Sort products"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              className="md:hidden shrink-0 flex items-center gap-1.5 rounded-xl"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
            </Button>
          </div>
        </div>

        {/* Inline Collection Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            pushUrlParams(categories, shapes, onOffer, searchTerm, sort);
          }}
          className="liquid-search rounded-2xl p-1.5 pl-3.5 flex items-center gap-2 md:max-w-lg"
        >
          <Search className="w-4 h-4 text-primary shrink-0" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by product name or brand..."
            className="flex-1 min-w-0 bg-transparent text-sm text-primary placeholder:text-muted focus:outline-none py-1.5"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setPage(1);
                pushUrlParams(categories, shapes, onOffer, '', sort);
              }}
              className="p-1.5 text-muted hover:text-signature transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className="h-8 px-3.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-signature active:scale-95 transition-all shrink-0"
          >
            Search
          </button>
        </form>

        {/* Horizontal Collection Pills */}
        <div className="flex overflow-x-auto pb-1 gap-2 snap-x scrollbar-hide">
          <button
            type="button"
            onClick={() => handleQuickCollection(null, false)}
            className={`snap-start shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
              categories.length === 0 && !onOffer
                ? 'bg-signature text-white shadow-sm'
                : 'liquid-glass text-primary border border-gold/25 hover:border-primary/40 hover:bg-white'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => {
            const active = categories.includes(cat.id) && categories.length === 1 && !onOffer;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleQuickCollection(cat.id, false)}
                className={`snap-start shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-signature text-white shadow-sm'
                    : 'liquid-glass text-primary border border-gold/25 hover:border-primary/40 hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleQuickCollection(null, true)}
            className={`snap-start shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
              onOffer && categories.length === 0
                ? 'bg-signature text-white shadow-sm'
                : 'liquid-glass text-primary border border-gold/50 hover:border-signature/50 hover:bg-white'
            }`}
          >
            Offers
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5 lg:gap-8">
        {/* Tablet & Desktop Sidebar */}
        <aside className="hidden md:block w-52 lg:w-60 shrink-0">
          <div className="liquid-glass rounded-3xl p-5 border border-gold/25 sticky top-24">
            <FilterSidebar />
          </div>
        </aside>

        {/* Mobile Liquid Glass Filter Bottom Sheet */}
        {mobileFiltersOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:hidden bg-primary/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <div
              className="w-full liquid-glass-strong rounded-t-3xl p-5 pb-safe max-h-[82vh] flex flex-col animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-gold/60 rounded-full mx-auto mb-3" />
              <div className="flex justify-between items-center pb-3 mb-4 border-b border-gold/25">
                <h2 className="text-lg font-bold font-heading text-primary">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-primary hover:text-signature"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-y-auto flex-1 pr-1">
                <FilterSidebar />
              </div>
              <div className="pt-4 mt-4 border-t border-gold/25 grid grid-cols-2 gap-2.5">
                <Button variant="secondary" onClick={clearAllFilters}>
                  Reset
                </Button>
                <Button onClick={() => setMobileFiltersOpen(false)}>
                  Show {total} Results
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                {products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="block h-full"
                  >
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

              {page < totalPages && (
                <div className="mt-10 flex justify-center">
                  <Button
                    variant="outline"
                    className="rounded-full px-8"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              )}
            </>
          ) : loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-white/70 rounded-2xl border border-white" />
              ))}
            </div>
          ) : (
            <div className="liquid-glass rounded-3xl text-center py-14 px-6 border border-gold/25">
              <h3 className="text-xl font-bold font-heading text-primary mb-2">
                No products found
              </h3>
              <p className="text-sm text-muted mb-6">
                Try adjusting your filters or search query to discover matching frames.
              </p>
              <Button variant="promo" className="rounded-full px-6" onClick={clearAllFilters}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 text-center text-gray-500">
          Loading collection...
        </div>
      }
    >
      <ProductsCatalog />
    </Suspense>
  );
}
