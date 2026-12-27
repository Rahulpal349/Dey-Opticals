"use client";

import React, { useEffect, useRef } from 'react';
import {
  loadCorsSafeImage,
  renderStaticTryOnComposite,
} from '@/components/tryon/EyewearRenderer';
import type {
  NormalizedLandmarkPoint,
  TryOnPoseConfig,
} from '@/lib/tryon/types';

interface EyewearCanvasProps {
  faceSrc: string;
  landmarks: NormalizedLandmarkPoint[] | null;
  overlayUrl: string | null;
  poseConfig: TryOnPoseConfig;
  className?: string;
  onRendered?: (dataUrl: string) => void;
  onError?: (message: string) => void;
}

export const EyewearCanvas: React.FC<EyewearCanvasProps> = ({
  faceSrc,
  landmarks,
  overlayUrl,
  poseConfig,
  className = '',
  onRendered,
  onError,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { aspectRatio, scaleFactor, offsetX, offsetY } = poseConfig;

  useEffect(() => {
    let cancelled = false;

    const render = async () => {
      const canvas = canvasRef.current;
      if (!canvas || !faceSrc) return;

      try {
        const [faceImg, overlayImg] = await Promise.all([
          loadCorsSafeImage(faceSrc),
          overlayUrl ? loadCorsSafeImage(overlayUrl) : Promise.resolve(null),
        ]);

        if (cancelled) return;

        renderStaticTryOnComposite(canvas, faceImg, landmarks, overlayImg, {
          aspectRatio,
          scaleFactor,
          offsetX,
          offsetY,
        });

        try {
          onRendered?.(canvas.toDataURL('image/png'));
        } catch {
          // Canvas export only blocked if upstream asset lacks CORS headers
        }
      } catch (err: unknown) {
        if (!cancelled) {
          onError?.(
            err instanceof Error
              ? err.message
              : 'Unable to render eyewear preview'
          );
        }
      }
    };

    void render();

    return () => {
      cancelled = true;
    };
  }, [
    faceSrc,
    landmarks,
    overlayUrl,
    aspectRatio,
    scaleFactor,
    offsetX,
    offsetY,
    onRendered,
    onError,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={`max-w-full max-h-full w-auto h-auto object-contain rounded-2xl ${className}`}
    />
  );
};
