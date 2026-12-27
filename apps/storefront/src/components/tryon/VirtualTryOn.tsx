"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  Camera,
  Sparkles,
  ShieldCheck,
  Upload,
  X,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { CameraPreview, type CameraPreviewHandle, type CameraSnapshot } from '@/components/tryon/CameraPreview';
import { PhotoUploader } from '@/components/tryon/PhotoUploader';
import { EyewearCanvas } from '@/components/tryon/EyewearCanvas';
import { ProductFrameSelector } from '@/components/tryon/ProductFrameSelector';
import { TryOnControls } from '@/components/tryon/TryOnControls';
import { TryOnComparison } from '@/components/tryon/TryOnComparison';
import { triggerPngDownload } from '@/components/tryon/EyewearRenderer';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import {
  isProductTryOnEligible,
  toTryOnProduct,
  type NormalizedLandmarkPoint,
  type TryOnMode,
  type TryOnProduct,
} from '@/lib/tryon/types';
import type { ProductDTO } from '@/shared/types/database';

interface VirtualTryOnProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct: ProductDTO;
  preloadedProducts?: ProductDTO[];
}

export const VirtualTryOn: React.FC<VirtualTryOnProps> = ({
  isOpen,
  onClose,
  initialProduct,
  preloadedProducts = [],
}) => {
  const { addToCart } = useStore();
  const cameraRef = useRef<CameraPreviewHandle>(null);

  const initialTryOnProduct = useMemo(
    () => toTryOnProduct(initialProduct),
    [initialProduct]
  );

  const [catalogFrames, setCatalogFrames] = useState<TryOnProduct[]>([]);
  const [selectedProduct, setSelectedProduct] =
    useState<TryOnProduct>(initialTryOnProduct);
  const [activeOverlayUrl, setActiveOverlayUrl] = useState<string | null>(
    initialTryOnProduct.overlayUrl
  );
  const [mode, setMode] = useState<TryOnMode>('choose');
  const [isComparing, setIsComparing] = useState(false);

  // Local client-only face/preview state (never uploaded automatically)
  const [capturedSnapshot, setCapturedSnapshot] =
    useState<CameraSnapshot | null>(null);
  const [capturedCompositeUrl, setCapturedCompositeUrl] = useState<string | null>(
    null
  );
  const [uploadedFaceSrc, setUploadedFaceSrc] = useState<string | null>(null);
  const [uploadedLandmarks, setUploadedLandmarks] = useState<
    NormalizedLandmarkPoint[] | null
  >(null);
  const [photoCompositeUrl, setPhotoCompositeUrl] = useState<string | null>(
    null
  );

  // Reset cleanly on open & stop camera tracks immediately on close
  useEffect(() => {
    if (!isOpen) {
      cameraRef.current?.stopCamera();
      setCapturedSnapshot(null);
      setCapturedCompositeUrl(null);
      setUploadedFaceSrc(null);
      setUploadedLandmarks(null);
      setPhotoCompositeUrl(null);
      setIsComparing(false);
      setMode('choose');
      return;
    }

    const mappedInitial = toTryOnProduct(initialProduct);
    setSelectedProduct(mappedInitial);
    setActiveOverlayUrl(mappedInitial.overlayUrl);
    setMode('choose');
    setIsComparing(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cameraRef.current?.stopCamera();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      cameraRef.current?.stopCamera();
    };
  }, [isOpen, initialProduct, onClose]);

  // Fetch all try-on eligible catalog products so shoppers can switch frames seamlessly
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const seeds = [initialProduct, ...preloadedProducts]
      .filter((p) => isProductTryOnEligible(p))
      .map(toTryOnProduct);

    setCatalogFrames((prev) => {
      const merged = new Map<string, TryOnProduct>();
      for (const item of [...seeds, ...prev]) {
        if (item.tryOnEnabled && item.overlayUrl) {
          merged.set(item.id, item);
        }
      }
      return Array.from(merged.values());
    });

    fetch('/api/products?limit=48', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.products) return;
        const eligible = (data.products as ProductDTO[])
          .filter((p) => isProductTryOnEligible(p))
          .map(toTryOnProduct);

        setCatalogFrames((prev) => {
          const merged = new Map<string, TryOnProduct>();
          for (const item of [initialTryOnProduct, ...eligible, ...prev]) {
            if (item.tryOnEnabled && item.overlayUrl) {
              merged.set(item.id, item);
            }
          }
          return Array.from(merged.values());
        });
      })
      .catch(() => {
        // Keep seeded eligible frames if offline/transient error
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialProduct, initialTryOnProduct, preloadedProducts]);

  const handleClose = useCallback(() => {
    cameraRef.current?.stopCamera();
    onClose();
  }, [onClose]);

  const handleSelectProduct = useCallback((nextProduct: TryOnProduct) => {
    setSelectedProduct(nextProduct);
    setActiveOverlayUrl(nextProduct.overlayUrl);
  }, []);

  const handleAddToCart = useCallback(
    (item: TryOnProduct = selectedProduct) => {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.thumbnail,
        slug: item.slug,
        quantity: 1,
      });
      toast.success(`Added ${item.name} to cart`);
    },
    [addToCart, selectedProduct]
  );

  const handleCapture = useCallback(() => {
    if (!cameraRef.current) return;
    const snap = cameraRef.current.captureSnapshot();
    if (!snap) {
      toast.error('Camera frame not ready yet. Please wait a moment.');
      return;
    }
    cameraRef.current.stopCamera();
    setCapturedSnapshot(snap);
    setCapturedCompositeUrl(snap.compositeDataUrl);
    toast.success('Captured! You can download or compare frames now.');
  }, []);

  const handleDownload = useCallback(() => {
    const fileSlug = selectedProduct.slug || 'eyewear';
    const activeUrl =
      capturedCompositeUrl ||
      capturedSnapshot?.compositeDataUrl ||
      photoCompositeUrl;
    if (activeUrl) {
      triggerPngDownload(activeUrl, `dey-opticals-tryon-${fileSlug}.png`);
      return;
    }
    toast.error('Capture or upload a selfie first to download.');
  }, [
    capturedCompositeUrl,
    capturedSnapshot,
    photoCompositeUrl,
    selectedProduct.slug,
  ]);

  const handleReset = useCallback(() => {
    setIsComparing(false);
    if (capturedSnapshot) {
      setCapturedSnapshot(null);
      setCapturedCompositeUrl(null);
      return;
    }
    if (mode === 'photo') {
      setUploadedFaceSrc(null);
      setUploadedLandmarks(null);
      setPhotoCompositeUrl(null);
      return;
    }
    setActiveOverlayUrl(selectedProduct.overlayUrl);
  }, [capturedSnapshot, mode, selectedProduct.overlayUrl]);

  if (!isOpen) return null;

  const isSelectedEligible = Boolean(
    selectedProduct.tryOnEnabled && activeOverlayUrl
  );

  const compareFaceSrc =
    capturedSnapshot?.cleanFaceDataUrl || uploadedFaceSrc || null;
  const compareLandmarks =
    capturedSnapshot?.cleanFaceDataUrl
      ? capturedSnapshot.landmarks
      : uploadedLandmarks;

  const activePoseConfig = {
    aspectRatio: selectedProduct.aspectRatio,
    scaleFactor: selectedProduct.scaleFactor,
    offsetX: selectedProduct.offsetX,
    offsetY: selectedProduct.offsetY,
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/95 backdrop-blur-xl flex flex-col text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Virtual Eyewear Try-On"
    >
      {/* Top Bar Header */}
      <header className="shrink-0 px-3 sm:px-6 py-3 border-b border-gold/25 flex items-center justify-between gap-3 bg-primary/80">
        <button
          type="button"
          onClick={() => {
            if (isComparing) {
              setIsComparing(false);
            } else if (capturedSnapshot) {
              setCapturedSnapshot(null);
            } else if (mode !== 'choose') {
              cameraRef.current?.stopCamera();
              setMode('choose');
            } else {
              handleClose();
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-center min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gold">
            2D Virtual Fit
          </p>
          <h2 className="text-sm sm:text-base font-bold font-heading truncate">
            Virtual Try-On
          </h2>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-signature text-white flex items-center justify-center transition-colors"
          aria-label="Close Virtual Try-On"
        >
          <X className="w-4 h-4" />
        </button>
      </header>

      {/* Mode Switcher Bar */}
      {isSelectedEligible && !isComparing && (
        <div className="shrink-0 px-3 sm:px-6 py-2 flex items-center justify-center gap-2 bg-primary/60 border-b border-white/10">
          <button
            type="button"
            onClick={() => {
              setCapturedSnapshot(null);
              setMode('camera');
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === 'camera'
                ? 'bg-signature text-white shadow-sm'
                : 'bg-white/10 text-white/85 hover:bg-white/20'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Camera</span>
          </button>
          <button
            type="button"
            onClick={() => {
              cameraRef.current?.stopCamera();
              setCapturedSnapshot(null);
              setMode('photo');
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === 'photo'
                ? 'bg-signature text-white shadow-sm'
                : 'bg-white/10 text-white/85 hover:bg-white/20'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>
        </div>
      )}

      {/* Main Preview Workspace */}
      <div className="flex-1 min-h-0 p-3 sm:p-5 flex flex-col gap-3 max-w-5xl w-full mx-auto">
        {!isSelectedEligible ? (
          <div className="flex-1 rounded-3xl liquid-glass text-primary p-6 sm:p-10 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-signature/10 text-signature flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-heading">
              Virtual try-on unavailable for this product
            </h3>
            <p className="text-xs sm:text-sm text-muted max-w-md">
              This frame does not currently have a verified transparent front-facing PNG overlay configured.
            </p>
            <Button onClick={handleClose} className="rounded-full px-6 mt-2">
              Return to Product
            </Button>
          </div>
        ) : isComparing && compareFaceSrc ? (
          <div className="flex-1 min-h-0 liquid-glass rounded-3xl p-3 sm:p-5 text-primary">
            <TryOnComparison
              faceSrc={compareFaceSrc}
              landmarks={compareLandmarks}
              products={
                catalogFrames.length > 0 ? catalogFrames : [selectedProduct]
              }
              initialLeftProductId={selectedProduct.id}
              onBack={() => setIsComparing(false)}
              onAddToCart={handleAddToCart}
            />
          </div>
        ) : capturedSnapshot ? (
          <div className="flex-1 min-h-0 relative bg-slate-950 rounded-3xl overflow-hidden border border-gold/30 flex items-center justify-center p-2">
            <EyewearCanvas
              faceSrc={capturedSnapshot.cleanFaceDataUrl}
              landmarks={capturedSnapshot.landmarks}
              overlayUrl={activeOverlayUrl}
              poseConfig={activePoseConfig}
              onRendered={setCapturedCompositeUrl}
            />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
              Captured Preview Ready — Switch Frames Below
            </span>
          </div>
        ) : mode === 'choose' ? (
          <div className="flex-1 rounded-3xl bg-white/5 border border-gold/25 p-5 sm:p-8 flex flex-col items-center justify-center text-center gap-5">
            <div className="relative w-44 h-24 rounded-2xl bg-white/95 border border-gold/35 p-3 shadow-lg flex items-center justify-center">
              {activeOverlayUrl && (
                <Image
                  src={activeOverlayUrl}
                  alt={selectedProduct.name}
                  fill
                  unoptimized
                  sizes="176px"
                  className="object-contain p-2"
                />
              )}
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 text-gold text-xs font-semibold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Ready to Try On
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-heading">
                {selectedProduct.name}
              </h3>
              <p className="text-xs sm:text-sm text-white/75 mt-1 max-w-md mx-auto">
                Choose how you would like to preview this frame. Face landmarks run locally in your browser.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
              <button
                type="button"
                onClick={() => setMode('camera')}
                className="p-4 rounded-2xl bg-signature hover:bg-signature/90 text-white font-semibold flex flex-col items-center gap-2 shadow-lg active:scale-[0.98] transition-all"
              >
                <Camera className="w-6 h-6" />
                <span className="text-sm">Start Live Camera</span>
                <span className="text-[11px] font-normal text-white/85">
                  Real-time head tracking
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('photo')}
                className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-gold/40 text-white font-semibold flex flex-col items-center gap-2 active:scale-[0.98] transition-all"
              >
                <Upload className="w-6 h-6 text-gold" />
                <span className="text-sm">Upload Selfie Photo</span>
                <span className="text-[11px] font-normal text-white/75">
                  JPG, PNG or WebP
                </span>
              </button>
            </div>

            <p className="inline-flex items-center gap-1.5 text-[11px] text-white/65">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Camera and photos stay 100% private on your device.
            </p>
          </div>
        ) : mode === 'camera' ? (
          <div className="flex-1 min-h-0">
            <CameraPreview
              ref={cameraRef}
              overlayUrl={activeOverlayUrl}
              poseConfig={activePoseConfig}
              onCapture={(snap) => setCapturedSnapshot(snap)}
              onSwitchToPhotoMode={() => {
                cameraRef.current?.stopCamera();
                setMode('photo');
              }}
            />
          </div>
        ) : (
          <div className="flex-1 min-h-0">
            <PhotoUploader
              overlayUrl={activeOverlayUrl}
              poseConfig={activePoseConfig}
              faceSrc={uploadedFaceSrc}
              landmarks={uploadedLandmarks}
              onPhotoProcessed={({ faceSrc, landmarks }) => {
                setUploadedFaceSrc(faceSrc);
                setUploadedLandmarks(landmarks);
              }}
              onCompositeRendered={(url) => setPhotoCompositeUrl(url)}
              onRemovePhoto={() => {
                setUploadedFaceSrc(null);
                setUploadedLandmarks(null);
                setPhotoCompositeUrl(null);
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Product Selector + Action Controls */}
      {isSelectedEligible && !isComparing && (
        <footer
          className="shrink-0 bg-ivory/95 text-primary border-t border-gold/35 px-3 sm:px-6 pt-3 space-y-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <div className="max-w-5xl mx-auto space-y-2.5">
            <ProductFrameSelector
              products={
                catalogFrames.length > 0 ? catalogFrames : [selectedProduct]
              }
              selectedProductId={selectedProduct.id}
              selectedOverlayUrl={activeOverlayUrl}
              onSelectProduct={handleSelectProduct}
              onSelectColorVariant={(variantUrl) =>
                setActiveOverlayUrl(variantUrl)
              }
            />

            <TryOnControls
              canCapture={mode === 'camera' && !capturedSnapshot}
              hasDownloadablePreview={Boolean(
                capturedCompositeUrl ||
                  capturedSnapshot?.compositeDataUrl ||
                  photoCompositeUrl
              )}
              canCompare={Boolean(compareFaceSrc)}
              inStock={selectedProduct.stockCount > 0}
              onCapture={handleCapture}
              onDownload={handleDownload}
              onCompare={() => setIsComparing(true)}
              onReset={handleReset}
              onAddToCart={() => handleAddToCart(selectedProduct)}
            />
          </div>
        </footer>
      )}
    </div>
  );
};
