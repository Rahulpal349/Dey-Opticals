"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Camera, Search, Sliders, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { TryOnAssetManager } from '@/components/products/TryOnAssetManager';
import { DEFAULT_TRYON_CONFIG } from '@/shared/lib/mappers';
import type { ProductDTO, ProductTryOnConfig } from '@/shared/types/database';

export default function AdminTryOnAssetsPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [draftTryOn, setDraftTryOn] = useState<ProductTryOnConfig>({
    ...DEFAULT_TRYON_CONFIG,
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState(false);

  const fetchProducts = async (searchQuery = '') => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/products?search=${encodeURIComponent(searchQuery)}`
      );
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      if (Array.isArray(data)) setProducts(data);
    } catch {
      toast.error('Failed to load catalog for Try-On management');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProducts();
  }, []);

  const openEditor = (product: ProductDTO) => {
    setEditingProduct(product);
    setUploadingAsset(false);
    setDraftTryOn(
      product.tryOn ? { ...product.tryOn } : { ...DEFAULT_TRYON_CONFIG }
    );
  };

  const handleQuickToggle = async (product: ProductDTO) => {
    const current = product.tryOn ?? DEFAULT_TRYON_CONFIG;
    if (!current.enabled && !current.overlayUrl) {
      openEditor(product);
      toast('Upload a transparent PNG overlay before enabling Virtual Try-On.');
      return;
    }

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tryOn: { ...current, enabled: !current.enabled },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');
      toast.success(
        !current.enabled
          ? `Virtual Try-On enabled for ${product.name}`
          : `Virtual Try-On disabled for ${product.name}`
      );
      void fetchProducts(search);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to toggle Try-On status'
      );
    }
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (uploadingAsset) {
      toast.error('Please wait for PNG upload to complete');
      return;
    }
    if (draftTryOn.enabled && !draftTryOn.overlayUrl) {
      toast.error('Upload a transparent PNG overlay before enabling Try-On');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tryOn: draftTryOn }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save Try-On asset');

      toast.success(`Saved Try-On calibration for ${editingProduct.name}`);
      setEditingProduct(null);
      void fetchProducts(search);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save Try-On configuration'
      );
    } finally {
      setSaving(false);
    }
  };

  const enabledCount = products.filter(
    (p) => p.tryOn?.enabled && p.tryOn?.overlayUrl
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-slate-800">
            Virtual Try-On Assets
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage transparent 2D PNG eyewear overlays, eye alignment scaling, and availability ({enabledCount} active)
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchProducts(search);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white p-12 rounded-xl border text-center text-gray-500">
            Loading catalog...
          </div>
        ) : products.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-xl border text-center text-gray-500">
            No products found.
          </div>
        ) : (
          products.map((product) => {
            const tryOn = product.tryOn ?? DEFAULT_TRYON_CONFIG;
            const active = Boolean(tryOn.enabled && tryOn.overlayUrl);
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">
                      {product.category.replace('-', ' ')} ·{' '}
                      {product.frameShape.replace('-', ' ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleQuickToggle(product)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 border transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {active ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="relative aspect-[16/9] w-full rounded-lg border bg-slate-50 flex items-center justify-center overflow-hidden">
                  {tryOn.overlayUrl ? (
                    <Image
                      src={tryOn.overlayUrl}
                      alt={`${product.name} transparent try-on overlay`}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400 text-xs">
                      <Camera className="w-5 h-5" />
                      <span>No transparent PNG assigned</span>
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between border-t pt-2.5">
                  <span>
                    Scale: <strong>{tryOn.scaleFactor.toFixed(2)}x</strong> · Aspect:{' '}
                    <strong>{tryOn.aspectRatio.toFixed(2)}</strong>
                  </span>
                  {tryOn.colorVariants.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {tryOn.colorVariants.length} variants
                    </span>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditor(product)}
                  className="w-full gap-2"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>
                    {tryOn.overlayUrl
                      ? 'Configure Overlay & Fit'
                      : 'Upload Transparent PNG'}
                  </span>
                </Button>
              </div>
            );
          })
        )}
      </div>

      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-4 pt-8 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-xl my-8">
            <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white rounded-t-2xl z-10">
              <div>
                <h2 className="text-lg font-bold font-heading text-slate-900">
                  Configure Try-On — {editingProduct.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Adjust eye alignment, aspect ratio, and color variants
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close try-on manager modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAsset} className="p-5 space-y-5">
              <TryOnAssetManager
                value={draftTryOn}
                productColors={editingProduct.colors ?? []}
                onChange={setDraftTryOn}
                onUploadingChange={setUploadingAsset}
              />

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || uploadingAsset}>
                  {uploadingAsset
                    ? 'Uploading PNG...'
                    : saving
                    ? 'Saving...'
                    : 'Save Try-On Settings'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
