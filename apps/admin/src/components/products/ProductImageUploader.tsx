"use client";

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  MAX_PRODUCT_IMAGES,
  convertImageToWebpUnder150Kb,
  formatFileSizeKb,
  isSupportedProductImageFile,
} from '@/lib/image-converter';

interface UploadTaskItem {
  id: string;
  name: string;
  status: 'converting' | 'uploading' | 'done' | 'error';
  detail: string;
}

interface ImageMeta {
  size: number;
  width?: number;
  height?: number;
}

interface ProductImageUploaderProps {
  images: string[];
  onImagesChange: (updater: (prev: string[]) => string[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({
  images,
  onImagesChange,
  onUploadingChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [tasks, setTasks] = useState<UploadTaskItem[]>([]);
  const [imageMeta, setImageMeta] = useState<Record<string, ImageMeta>>({});

  const inFlightCount = tasks.filter(
    (item) => item.status === 'converting' || item.status === 'uploading'
  ).length;
  const remainingSlots = Math.max(
    0,
    MAX_PRODUCT_IMAGES - images.length - inFlightCount
  );

  const updateTask = (id: string, patch: Partial<UploadTaskItem>) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    if (remainingSlots <= 0) {
      toast.error(`Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.`);
      return;
    }

    const acceptedFiles = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      toast(
        `Only adding ${remainingSlots} image${remainingSlots > 1 ? 's' : ''} (maximum ${MAX_PRODUCT_IMAGES} total).`
      );
    }

    onUploadingChange?.(true);

    const queued: UploadTaskItem[] = acceptedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      name: file.name,
      status: 'converting',
      detail: 'Converting to WebP (< 150 KB)...',
    }));

    setTasks((prev) => [...queued, ...prev].slice(0, 10));

    try {
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const taskId = queued[i].id;

        if (!isSupportedProductImageFile(file)) {
          const message = 'Only JPEG, JPG, PNG, or WebP files are allowed.';
          updateTask(taskId, { status: 'error', detail: message });
          toast.error(`${file.name}: ${message}`);
          continue;
        }

        try {
          const converted = await convertImageToWebpUnder150Kb(file);

          updateTask(taskId, {
            status: 'uploading',
            detail: `Uploading ${formatFileSizeKb(converted.convertedSize)} WebP...`,
          });

          const payload = new FormData();
          payload.append('file', converted.file);

          const res = await fetch('/api/products/upload', {
            method: 'POST',
            body: payload,
          });
          const data = await res.json();

          if (!res.ok || !data?.url) {
            throw new Error(data?.error || 'Upload to storage failed');
          }

          setImageMeta((prev) => ({
            ...prev,
            [data.url]: {
              size: Number(data.size || converted.convertedSize),
              width: converted.width,
              height: converted.height,
            },
          }));

          onImagesChange((prev) => {
            if (prev.length >= MAX_PRODUCT_IMAGES) return prev;
            return [...prev, data.url];
          });

          updateTask(taskId, {
            status: 'done',
            detail: `${formatFileSizeKb(converted.originalSize)} -> ${formatFileSizeKb(converted.convertedSize)} WebP`,
          });
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Image conversion or upload failed';
          updateTask(taskId, { status: 'error', detail: message });
          toast.error(message);
        }
      }
    } finally {
      onUploadingChange?.(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (remainingSlots <= 0) {
      toast.error(`Maximum ${MAX_PRODUCT_IMAGES} images allowed.`);
      return;
    }
    if (e.dataTransfer.files?.length) {
      void handleFilesSelected(e.dataTransfer.files);
    }
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length) return;
    onImagesChange((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const removeImage = (index: number) => {
    onImagesChange((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PRODUCT_IMAGES) {
      toast.error(`Maximum ${MAX_PRODUCT_IMAGES} images allowed.`);
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new Error('URL must start with http:// or https://');
      }
      onImagesChange((prev) =>
        prev.length >= MAX_PRODUCT_IMAGES ? prev : [...prev, parsed.toString()]
      );
      setManualUrl('');
      setShowUrlInput(false);
    } catch {
      toast.error('Please enter a valid image URL');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-slate-800">
          Product Images *{' '}
          <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {images.length} / {MAX_PRODUCT_IMAGES}
          </span>
        </label>
        <span className="text-xs text-slate-500">
          JPEG / JPG / PNG auto-converted to WebP under 150 KB
        </span>
      </div>

      {/* Dropzone */}
      <div
        role="button"
        tabIndex={remainingSlots > 0 ? 0 : -1}
        aria-disabled={remainingSlots <= 0}
        onClick={() => {
          if (remainingSlots > 0) fileInputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && remainingSlots > 0) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (remainingSlots > 0) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
          remainingSlots <= 0
            ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
            : isDragging
            ? 'border-primary bg-primary/5 cursor-pointer'
            : 'border-slate-300 hover:border-primary/60 hover:bg-slate-50/70 cursor-pointer'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void handleFilesSelected(e.target.files);
            }
          }}
        />
        <div className="flex flex-col items-center gap-1.5">
          <UploadCloud className="w-7 h-7 text-slate-500" />
          <p className="text-sm font-medium text-slate-700">
            {remainingSlots > 0
              ? `Click to upload or drag & drop images (${remainingSlots} slot${remainingSlots > 1 ? 's' : ''} left)`
              : `Maximum ${MAX_PRODUCT_IMAGES} images reached`}
          </p>
          <p className="text-xs text-slate-500">
            Uploads up to 10 images to Supabase <code className="font-mono">product-image</code> bucket
          </p>
        </div>
      </div>

      {/* Live conversion / upload status queue */}
      {tasks.length > 0 && (
        <div className="space-y-1.5 bg-slate-50 border rounded-lg p-2.5 max-h-36 overflow-y-auto">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-2 text-xs text-slate-700"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {task.status === 'converting' || task.status === 'uploading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary shrink-0" />
                ) : task.status === 'done' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                )}
                <span className="truncate font-medium">{task.name}</span>
              </div>
              <span
                className={`shrink-0 ${
                  task.status === 'error'
                    ? 'text-red-600'
                    : task.status === 'done'
                    ? 'text-emerald-700'
                    : 'text-slate-500'
                }`}
              >
                {task.detail}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded / Attached Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-1">
          {images.map((url, index) => {
            const meta = imageMeta[url];
            return (
              <div
                key={`${url}-${index}`}
                className="group relative rounded-xl border bg-slate-50 overflow-hidden shadow-xs"
              >
                <div className="relative aspect-square w-full bg-white">
                  <Image
                    src={url}
                    alt={`Product image ${index + 1}`}
                    fill
                    unoptimized
                    sizes="160px"
                    className="object-contain p-1"
                  />
                </div>

                <span
                  className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    index === 0
                      ? 'bg-primary text-white'
                      : 'bg-black/65 text-white'
                  }`}
                >
                  {index === 0 ? '#1 Primary' : `#${index + 1}`}
                </span>

                {meta && (
                  <span className="absolute bottom-8 left-1.5 px-1.5 py-0.5 rounded bg-emerald-600/90 text-white text-[10px] font-medium">
                    {formatFileSizeKb(meta.size)} WebP
                  </span>
                )}

                <div className="flex items-center justify-between px-1.5 py-1 bg-white border-t">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveImage(index, index - 1)}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                      aria-label={`Move image ${index + 1} left`}
                      title="Move left"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
                    </button>
                    <button
                      type="button"
                      disabled={index === images.length - 1}
                      onClick={() => moveImage(index, index + 1)}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                      aria-label={`Move image ${index + 1} right`}
                      title="Move right"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="p-1 rounded hover:bg-red-50 text-slate-500 hover:text-red-600"
                    aria-label={`Remove image ${index + 1}`}
                    title="Remove image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Optional direct URL input fallback */}
      {remainingSlots > 0 && (
        <div className="pt-1">
          {!showUrlInput ? (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-primary"
            >
              <LinkIcon className="w-3.5 h-3.5" /> Or add an external image URL
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://..."
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddManualUrl();
                  }
                }}
                className="flex-1 border rounded-lg px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-700"
              >
                Add URL
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUrlInput(false);
                  setManualUrl('');
                }}
                className="px-2.5 py-1.5 rounded-lg border text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
