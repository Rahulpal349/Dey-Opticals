"use client";

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Upload,
  RotateCcw,
  Trash2,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DEFAULT_TRYON_CONFIG } from '@/shared/lib/mappers';
import type { ProductTryOnConfig } from '@/shared/types/database';

interface TryOnAssetManagerProps {
  value: ProductTryOnConfig;
  productColors?: string[];
  onChange: (next: ProductTryOnConfig) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

async function inspectPngDimensionsAndTransparency(file: File): Promise<{
  width: number;
  height: number;
  aspectRatio: number;
  hasTransparency: boolean;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode PNG overlay.'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || 1;
    const height = img.naturalHeight || 1;
    const aspectRatio = Number((width / height).toFixed(3));

    let hasTransparency = false;
    try {
      const sampleW = Math.min(96, width);
      const sampleH = Math.min(96, height);
      const canvas = document.createElement('canvas');
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 245) {
            hasTransparency = true;
            break;
          }
        }
      }
    } catch {
      hasTransparency = true;
    }

    return { width, height, aspectRatio, hasTransparency };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const TryOnAssetManager: React.FC<TryOnAssetManagerProps> = ({
  value,
  productColors = [],
  onChange,
  onUploadingChange,
}) => {
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const variantInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [variantColorName, setVariantColorName] = useState('');
  const [transparencyWarning, setTransparencyWarning] = useState(false);

  const uploadPngToTryOnBucket = async (file: File): Promise<string> => {
    const mime = (file.type || '').toLowerCase();
    const isPng = mime === 'image/png' || file.name.toLowerCase().endsWith('.png');
    if (!isPng) {
      throw new Error('Only transparent PNG files (.png) are accepted for Try-On overlays.');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Try-On PNG overlay must be under 2 MB.');
    }

    const payload = new FormData();
    payload.append('file', file);
    const res = await fetch('/api/products/tryon-upload', {
      method: 'POST',
      body: payload,
    });
    const data = await res.json();
    if (!res.ok || !data?.url) {
      throw new Error(data?.error || 'Failed to upload PNG overlay.');
    }
    return data.url as string;
  };

  const handlePrimaryOverlaySelected = async (file: File) => {
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const meta = await inspectPngDimensionsAndTransparency(file);
      setTransparencyWarning(!meta.hasTransparency);

      const url = await uploadPngToTryOnBucket(file);
      onChange({
        ...value,
        enabled: true,
        overlayUrl: url,
        aspectRatio: Math.min(6, Math.max(0.5, meta.aspectRatio)),
      });

      if (!meta.hasTransparency) {
        toast('Uploaded PNG appears opaque — use a transparent background PNG for realistic Try-On.', {
          duration: 4500,
        });
      } else {
        toast.success(`Try-On PNG uploaded (Aspect ${meta.aspectRatio})`);
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to upload Try-On asset'
      );
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (overlayInputRef.current) overlayInputRef.current.value = '';
    }
  };

  const handleVariantOverlaySelected = async (file: File) => {
    const color = variantColorName.trim();
    if (!color) {
      toast.error('Enter or pick a variant colour name first.');
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadPngToTryOnBucket(file);
      const nextVariants = [
        ...value.colorVariants.filter(
          (v) => v.color.toLowerCase() !== color.toLowerCase()
        ),
        { color, overlayUrl: url },
      ];
      onChange({
        ...value,
        colorVariants: nextVariants,
      });
      setVariantColorName('');
      toast.success(`Added ${color} Try-On overlay variant`);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to upload variant PNG'
      );
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (variantInputRef.current) variantInputRef.current.value = '';
    }
  };

  // Interactive preview positioning relative to synthetic reference eyes
  // In the 240x180 calibration canvas: reference eye distance is 72px centered at (120, 82)
  const previewEyeDistPct = 30; // 30% of calibration stage width
  const frameWidthPct = previewEyeDistPct * value.scaleFactor;
  const frameHeightPct = frameWidthPct / Math.max(0.5, value.aspectRatio);
  const offsetXPct = value.offsetX * frameWidthPct;
  const offsetYPct = value.offsetY * frameHeightPct;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              2D Virtual Try-On Asset &amp; Alignment
            </h3>
            <p className="text-xs text-slate-500">
              Upload a front-facing transparent PNG (stored in <code className="font-mono">tryon-assets</code> bucket)
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => {
              const checked = e.target.checked;
              if (checked && !value.overlayUrl) {
                toast.error('Upload a transparent PNG overlay before enabling Virtual Try-On.');
                return;
              }
              onChange({ ...value, enabled: checked });
            }}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span>Enable Try-On</span>
        </label>
      </div>

      {/* Upload / Replace Transparent PNG */}
      <input
        ref={overlayInputRef}
        type="file"
        accept=".png,image/png"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) void handlePrimaryOverlaySelected(picked);
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Left: Live Eye-Alignment Calibration Stage */}
        <div className="space-y-2">
          <div className="relative w-full aspect-[4/3] rounded-xl border bg-gradient-to-b from-slate-100 to-slate-200 overflow-hidden flex items-center justify-center">
            {/* Reference facial landmark proportion guide */}
            <svg
              viewBox="0 0 240 180"
              className="w-full h-full opacity-55 pointer-events-none select-none"
              aria-hidden="true"
            >
              {/* Head silhouette */}
              <ellipse
                cx="120"
                cy="92"
                rx="64"
                ry="78"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              {/* Eyebrows */}
              <path
                d="M72 64 Q86 58 100 64"
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M140 64 Q154 58 168 64"
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Eye-line & eye centers (30% apart = x=84 & x=156) */}
              <line
                x1="70"
                y1="78"
                x2="170"
                y2="78"
                stroke="#CBD5E1"
                strokeDasharray="3 3"
              />
              <circle cx="84" cy="78" r="5" fill="#1E293B" />
              <circle cx="156" cy="78" r="5" fill="#1E293B" />
              {/* Nose bridge + tip */}
              <path
                d="M120 78 L116 112 Q120 116 124 112"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Mouth */}
              <path
                d="M104 134 Q120 142 136 134"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            {value.overlayUrl ? (
              <div
                className="absolute pointer-events-none"
                style={{
                  width: `${frameWidthPct}%`,
                  aspectRatio: `${value.aspectRatio}`,
                  left: `calc(50% + ${offsetXPct}%)`,
                  top: `calc(43.33% + ${offsetYPct}%)`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <Image
                  src={value.overlayUrl}
                  alt="Try-On overlay calibration preview"
                  fill
                  unoptimized
                  sizes="280px"
                  className="object-contain"
                />
              </div>
            ) : (
              <span className="absolute bottom-3 px-3 py-1 rounded-full bg-white/90 text-[11px] font-medium text-slate-600 shadow-xs">
                No transparent PNG uploaded yet
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => overlayInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{value.overlayUrl ? 'Replace PNG Asset' : 'Upload PNG Asset'}</span>
            </button>

            {value.overlayUrl && (
              <button
                type="button"
                onClick={() => {
                  setTransparencyWarning(false);
                  onChange({ ...DEFAULT_TRYON_CONFIG });
                }}
                className="px-2.5 py-1.5 rounded-lg border bg-white hover:bg-red-50 text-xs font-medium text-red-600 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  scaleFactor: DEFAULT_TRYON_CONFIG.scaleFactor,
                  offsetX: 0,
                  offsetY: 0,
                })
              }
              className="px-2.5 py-1.5 rounded-lg border bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Fit</span>
            </button>
          </div>

          {value.overlayUrl && (
            <p
              className={`text-[11px] flex items-center gap-1 font-medium ${
                transparencyWarning ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {transparencyWarning ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Opaque PNG warning: upload a transparent PNG for best fit.
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Transparent overlay PNG attached</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Right: Numeric Sliders + Optional Color Variant Overlays */}
        <div className="space-y-3 bg-white border rounded-xl p-3.5">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Scale Factor (vs eye distance)</span>
              <span className="font-mono">{value.scaleFactor.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="1.2"
              max="3.2"
              step="0.05"
              value={value.scaleFactor}
              onChange={(e) =>
                onChange({ ...value, scaleFactor: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Horizontal Offset (X)</span>
              <span className="font-mono">{value.offsetX.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-0.3"
              max="0.3"
              step="0.01"
              value={value.offsetX}
              onChange={(e) =>
                onChange({ ...value, offsetX: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Vertical Offset (Y)</span>
              <span className="font-mono">{value.offsetY.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-0.4"
              max="0.4"
              step="0.01"
              value={value.offsetY}
              onChange={(e) =>
                onChange({ ...value, offsetY: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Frame Aspect Ratio (W / H)</span>
              <span className="font-mono">{value.aspectRatio.toFixed(2)}</span>
            </div>
            <input
              type="number"
              min="0.5"
              max="6"
              step="0.01"
              value={value.aspectRatio}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n)) {
                  onChange({ ...value, aspectRatio: n });
                }
              }}
              className="w-full border rounded-lg px-2.5 py-1.5 text-xs font-mono"
            />
          </div>

          {/* Optional Color Variant Overlays */}
          <div className="pt-2 border-t space-y-2">
            <span className="block text-xs font-semibold text-slate-800">
              Color Variant Overlays (Optional)
            </span>
            <div className="flex gap-1.5">
              <input
                type="text"
                list="product-color-options"
                placeholder="Color name (e.g. Gold)"
                value={variantColorName}
                onChange={(e) => setVariantColorName(e.target.value)}
                className="flex-1 min-w-0 border rounded-lg px-2.5 py-1 text-xs"
              />
              <datalist id="product-color-options">
                {productColors.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <input
                ref={variantInputRef}
                type="file"
                accept=".png,image/png"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) void handleVariantOverlaySelected(picked);
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  if (!variantColorName.trim()) {
                    toast.error('Enter a variant color name first.');
                    return;
                  }
                  variantInputRef.current?.click();
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-1 shrink-0 hover:bg-slate-700"
              >
                <Plus className="w-3 h-3" />
                <span>PNG</span>
              </button>
            </div>

            {value.colorVariants.length > 0 && (
              <div className="space-y-1">
                {value.colorVariants.map((variant) => (
                  <div
                    key={`${variant.color}-${variant.overlayUrl}`}
                    className="flex items-center justify-between gap-2 bg-slate-50 border rounded-lg px-2 py-1 text-xs"
                  >
                    <span className="font-medium truncate">{variant.color}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...value,
                          colorVariants: value.colorVariants.filter(
                            (v) => v.color !== variant.color
                          ),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                      aria-label={`Remove ${variant.color} overlay`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
