"use client";

import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { EyewearCanvas } from '@/components/tryon/EyewearCanvas';
import { FaceLandmarkDetector } from '@/components/tryon/FaceLandmarkDetector';
import {
  assessFaceDetectionQuality,
  computeEyewearPose,
  estimateLumaFromCanvas,
  selectPrimaryFaceIndex,
} from '@/lib/tryon/eyewear-geometry';
import type {
  FaceDetectionStatus,
  NormalizedLandmarkPoint,
  TryOnPoseConfig,
} from '@/lib/tryon/types';

const ACCEPTED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

interface PhotoUploaderProps {
  overlayUrl: string | null;
  poseConfig: TryOnPoseConfig;
  faceSrc: string | null;
  landmarks: NormalizedLandmarkPoint[] | null;
  onPhotoProcessed: (payload: {
    faceSrc: string;
    landmarks: NormalizedLandmarkPoint[] | null;
  }) => void;
  onCompositeRendered: (dataUrl: string) => void;
  onRemovePhoto: () => void;
}

async function normalizeUploadedImageToDataUrl(
  file: File
): Promise<{ dataUrl: string; luma: number; canvas: HTMLCanvasElement }> {
  let source: ImageBitmap | HTMLImageElement;
  let cleanup = () => {};

  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    source = bitmap;
    cleanup = () => bitmap.close();
  } else {
    const url = URL.createObjectURL(file);
    cleanup = () => URL.revokeObjectURL(url);
    source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Unable to read uploaded image.'));
      img.src = url;
    });
  }

  try {
    const srcW =
      source instanceof HTMLImageElement ? source.naturalWidth : source.width;
    const srcH =
      source instanceof HTMLImageElement ? source.naturalHeight : source.height;
    const scale = Math.min(1, 1200 / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D unavailable.');

    ctx.drawImage(source, 0, 0, width, height);
    const luma = estimateLumaFromCanvas(ctx, width, height);
    return { dataUrl: canvas.toDataURL('image/png'), luma, canvas };
  } finally {
    cleanup();
  }
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  overlayUrl,
  poseConfig,
  faceSrc,
  landmarks,
  onPhotoProcessed,
  onCompositeRendered,
  onRemovePhoto,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const detectorRef = useRef<FaceLandmarkDetector | null>(null);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<FaceDetectionStatus>('initializing');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    return () => {
      detectorRef.current?.dispose();
      detectorRef.current = null;
    };
  }, []);

  const handleFile = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const validMime = ACCEPTED_TYPES.has((file.type || '').toLowerCase());
    const validExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validMime && !validExt) {
      setStatus('error');
      setStatusMessage('Please choose a JPG, JPEG, PNG, or WebP photo.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setStatus('error');
      setStatusMessage('Image is too large. Please choose a photo under 15 MB.');
      return;
    }

    setProcessing(true);
    setStatus('initializing');
    setStatusMessage('Detecting eye landmarks locally...');

    try {
      const { dataUrl, luma, canvas } = await normalizeUploadedImageToDataUrl(file);

      if (!detectorRef.current) {
        detectorRef.current = new FaceLandmarkDetector();
      }
      const result = await detectorRef.current.detectImage(canvas);
      const faces = result.faceLandmarks || [];

      if (faces.length > 0) {
        const primaryIdx = selectPrimaryFaceIndex(faces);
        const primary = faces[primaryIdx];
        const pose = computeEyewearPose(
          primary,
          canvas.width,
          canvas.height,
          poseConfig,
          false
        );
        const quality = assessFaceDetectionQuality(
          faces,
          canvas.width,
          canvas.height,
          pose,
          luma
        );
        setStatus(quality.status);
        setStatusMessage(quality.message);
        onPhotoProcessed({ faceSrc: dataUrl, landmarks: primary });
      } else {
        setStatus('no_face');
        setStatusMessage(
          'No face detected in this photo. Please upload a clear, front-facing selfie.'
        );
        onPhotoProcessed({ faceSrc: dataUrl, landmarks: null });
      }
    } catch (err: unknown) {
      setStatus('error');
      setStatusMessage(
        err instanceof Error
          ? err.message
          : 'Could not process the uploaded photo.'
      );
    } finally {
      setProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 rounded-3xl overflow-hidden border border-gold/30 flex items-center justify-center p-2 sm:p-4">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) void handleFile(picked);
        }}
      />

      {!faceSrc ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleFile(dropped);
          }}
          className="w-full max-w-md rounded-3xl border-2 border-dashed border-gold/45 bg-white/10 hover:bg-white/15 backdrop-blur-md p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center gap-3 text-white"
        >
          <div className="w-12 h-12 rounded-2xl bg-signature/20 border border-signature/40 flex items-center justify-center">
            {processing ? (
              <Loader2 className="w-6 h-6 animate-spin text-gold" />
            ) : (
              <Upload className="w-6 h-6 text-gold" />
            )}
          </div>
          <div>
            <p className="text-sm sm:text-base font-bold">
              {processing ? 'Processing Selfie...' : 'Upload Front-Facing Selfie'}
            </p>
            <p className="text-xs text-white/75 mt-1">
              Supports JPG, JPEG, PNG &amp; WebP. Tap or drag photo here.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] text-emerald-200 border border-emerald-400/25">
            <ShieldCheck className="w-3.5 h-3.5" />
            Processed on your device — never uploaded
          </span>
        </div>
      ) : (
        <div className="relative w-full h-full flex items-center justify-center">
          <EyewearCanvas
            faceSrc={faceSrc}
            landmarks={landmarks}
            overlayUrl={overlayUrl}
            poseConfig={poseConfig}
            onRendered={onCompositeRendered}
          />

          {/* Top bar controls on uploaded photo */}
          <div className="absolute top-1.5 inset-x-1.5 flex items-center justify-between gap-2 pointer-events-none">
            {statusMessage && (
              <div
                className={`pointer-events-auto px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border inline-flex items-center gap-1.5 shadow-sm ${
                  status === 'ready'
                    ? 'bg-emerald-950/75 border-emerald-400/40 text-emerald-200'
                    : 'bg-primary/85 border-signature/40 text-white'
                }`}
              >
                {status === 'ready' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-signature shrink-0" />
                )}
                <span className="truncate max-w-[190px] sm:max-w-xs">
                  {statusMessage}
                </span>
              </div>
            )}

            <div className="pointer-events-auto flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 rounded-full liquid-glass-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:border-gold transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('initializing');
                  setStatusMessage('');
                  onRemovePhoto();
                }}
                className="w-8 h-8 rounded-full liquid-glass-dark text-white hover:text-signature flex items-center justify-center transition-colors"
                aria-label="Remove uploaded photo"
                title="Remove photo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
