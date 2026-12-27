"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Search, Plus, Edit2, Trash2, X, Camera } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ProductImageUploader } from '@/components/products/ProductImageUploader';
import { TryOnAssetManager } from '@/components/products/TryOnAssetManager';
import { DEFAULT_TRYON_CONFIG } from '@/shared/lib/mappers';
import toast from 'react-hot-toast';
import type { ProductDTO, ProductTryOnConfig } from '@/shared/types/database';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'eyeglasses',
    frameShape: 'rectangle',
    price: '',
    mrp: '',
    stockCount: '',
    images: [] as string[],
    colorsText: '',
    tryOn: { ...DEFAULT_TRYON_CONFIG } as ProductTryOnConfig,
    description: '',
    featuresText: '',
    isNewArrival: false,
  });

  const fetchProducts = async (searchQuery = '') => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/products?search=${encodeURIComponent(searchQuery)}`
      );
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      if (Array.isArray(data)) setProducts(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(search);
  };

  const openAddModal = () => {
    setEditingId(null);
    setUploadingImages(false);
    setFormData({
      name: '',
      brand: '',
      category: 'eyeglasses',
      frameShape: 'rectangle',
      price: '',
      mrp: '',
      stockCount: '',
      images: [],
      colorsText: '',
      tryOn: { ...DEFAULT_TRYON_CONFIG },
      description: '',
      featuresText: '',
      isNewArrival: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingId(product.id);
    setUploadingImages(false);
    setFormData({
      name: product.name,
      brand: product.brand || '',
      category: product.category,
      frameShape: product.frameShape,
      price: product.price.toString(),
      mrp: product.mrp.toString(),
      stockCount: product.stockCount.toString(),
      images: product.images && product.images.length > 0 ? [...product.images] : [],
      colorsText: (product.colors ?? []).join(', '),
      tryOn: product.tryOn ? { ...product.tryOn } : { ...DEFAULT_TRYON_CONFIG },
      description: product.description || '',
      featuresText: (product.features ?? []).join(', '),
      isNewArrival: Boolean(product.isNewArrival),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      toast.success('Product deleted');
      fetchProducts(search);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete product');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingImages) {
      toast.error('Please wait for image uploads to finish');
      return;
    }

    const cleanImages = formData.images
      .map((img) => img.trim())
      .filter(Boolean);

    if (cleanImages.length === 0) {
      toast.error('Please upload at least 1 product image');
      return;
    }

    if (cleanImages.length > 10) {
      toast.error('You can upload up to 10 product images');
      return;
    }

    setSubmitting(true);

    const payload = {
      name: formData.name,
      brand: formData.brand || 'Dey Opticals',
      category: formData.category,
      frameShape: formData.frameShape,
      price: Number(formData.price),
      mrp: Number(formData.mrp),
      stockCount: Number(formData.stockCount),
      images: cleanImages,
      colors: formData.colorsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      tryOn: formData.tryOn,
      description: formData.description,
      features: formData.featuresText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
      isNewArrival: formData.isNewArrival,
    };

    try {
      const res = await fetch(
        editingId ? `/api/products/${editingId}` : `/api/products`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      setIsModalOpen(false);
      fetchProducts(search);
      toast.success(editingId ? 'Product updated' : 'Product created');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-bold font-heading text-slate-800">Products</h1>
        <Button onClick={openAddModal} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      <div className="bg-white p-4 rounded-xl border shadow-sm">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products by name..."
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

      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Stock</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 relative bg-gray-100 rounded border overflow-hidden shrink-0">
                          {product.images && product.images[0] ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                              No Img
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-900">{product.name}</p>
                            {product.tryOn?.enabled && product.tryOn?.overlayUrl && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                                <Camera className="w-3 h-3" /> Try-On
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize">
                      {product.category.replace('-', ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-gray-500 line-through">
                        ₹{product.mrp.toLocaleString('en-IN')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          product.stockCount > 0
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {product.stockCount > 0
                          ? `${product.stockCount} in stock`
                          : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="p-2 text-slate-400 hover:text-primary transition-colors"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center p-4 pt-10 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl my-8">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-2xl z-10">
              <h2 className="text-xl font-bold font-heading">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Brand *</label>
                  <input
                    required
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 capitalize"
                  >
                    {[
                      'eyeglasses',
                      'sunglasses',
                      'contact-lenses',
                      'kids-glasses',
                      'computer-glasses',
                      'reading-glasses',
                      'sports-glasses',
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Frame Shape *</label>
                  <select
                    value={formData.frameShape}
                    onChange={(e) =>
                      setFormData({ ...formData, frameShape: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 capitalize"
                  >
                    {[
                      'rectangle',
                      'cat-eye',
                      'aviator',
                      'geometric',
                      'round',
                      'clubmaster',
                      'square',
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">MRP (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Stock Count *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.stockCount}
                    onChange={(e) =>
                      setFormData({ ...formData, stockCount: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="is-new-arrival"
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={(e) =>
                      setFormData({ ...formData, isNewArrival: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label htmlFor="is-new-arrival" className="text-sm font-medium">
                    Mark as New Arrival
                  </label>
                </div>

                <div className="md:col-span-2">
                  <ProductImageUploader
                    images={formData.images}
                    onUploadingChange={setUploadingImages}
                    onImagesChange={(updater) =>
                      setFormData((prev) => ({
                        ...prev,
                        images: updater(prev.images),
                      }))
                    }
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-medium">
                      Frame Colours (Optional, comma-separated)
                    </label>
                    <span className="text-xs text-slate-500">
                      Leave empty if only one colour
                    </span>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Obsidian Black, Classic Gold, Rose Pink"
                    value={formData.colorsText}
                    onChange={(e) =>
                      setFormData({ ...formData, colorsText: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {[
                      'Obsidian Black',
                      'Classic Gold',
                      'Rose Pink',
                      'Tortoise Amber',
                      'Silver',
                      'Crystal Clear',
                    ].map((preset) => {
                      const currentColors = formData.colorsText
                        .split(',')
                        .map((c) => c.trim())
                        .filter(Boolean);
                      const active = currentColors.some(
                        (c) => c.toLowerCase() === preset.toLowerCase()
                      );
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            const nextColors = active
                              ? currentColors.filter(
                                  (c) => c.toLowerCase() !== preset.toLowerCase()
                                )
                              : [...currentColors, preset];
                            setFormData({
                              ...formData,
                              colorsText: nextColors.join(', '),
                            });
                          }}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {active ? `✓ ${preset}` : `+ ${preset}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">
                    Key Features (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="100% UV Protection, Lightweight Titanium, Includes case"
                    value={formData.featuresText}
                    onChange={(e) =>
                      setFormData({ ...formData, featuresText: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>

                <div className="md:col-span-2">
                  <TryOnAssetManager
                    value={formData.tryOn}
                    productColors={formData.colorsText
                      .split(',')
                      .map((c) => c.trim())
                      .filter(Boolean)}
                    onChange={(nextTryOn) =>
                      setFormData((prev) => ({ ...prev, tryOn: nextTryOn }))
                    }
                    onUploadingChange={setUploadingImages}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting || uploadingImages}>
                  {uploadingImages
                    ? 'Uploading Images...'
                    : submitting
                    ? 'Saving...'
                    : editingId
                    ? 'Save Changes'
                    : 'Create Product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
