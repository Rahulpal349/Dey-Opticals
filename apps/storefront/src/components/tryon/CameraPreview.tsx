"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Camera,
  RefreshCw,
  Upload,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { FaceLandmarkDetector } from '@/components/tryon/FaceLandmarkDetector';
import {
  drawEyewearOverlay,
  drawNativeFrame,
  loadCorsSafeImage,
} from '@/components/tryon/EyewearRenderer';
import {
  PoseSmoother,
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

export interface CameraSnapshot {
  compositeDataUrl: string;
  cleanFaceDataUrl: string;
  landmarks: NormalizedLandmarkPoint[] | null;
}

export interface CameraPreviewHandle {
  stopCamera: () => void;
  flipCamera: () => void;
  captureSnapshot: () => CameraSnapshot | null;
}

interface CameraPreviewProps {
  overlayUrl: string | null;
  poseConfig: TryOnPoseConfig;
  onCapture?: (snapshot: CameraSnapshot) => void;
  onSwitchToPhotoMode: () => void;
}

export const CameraPreview = forwardRef<
  CameraPreviewHandle,
  CameraPreviewProps
>(function CameraPreview(
  { overlayUrl, poseConfig, onCapture, onSwitchToPhotoMode },
  ref
) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<FaceLandmarkDetector | null>(null);
  const smootherRef = useRef(new PoseSmoother(0.42));
  const overlayCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const activeOverlayImgRef = useRef<HTMLImageElement | null>(null);
  const poseConfigRef = useRef<TryOnPoseConfig>(poseConfig);
  const facingModeRef = useRef<'user' | 'environment'>('user');
  const lastRawLandmarksRef = useRef<NormalizedLandmarkPoint[] | null>(null);
  const frameCounterRef = useRef(0);
  const lastLumaRef = useRef<number>(128);
  const lastInferenceAtRef = useRef(0);
  const minInferenceIntervalMsRef = useRef(32);
  const lastStatusUpdateAtRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [status, setStatus] = useState<FaceDetectionStatus>('initializing');
  const [statusText, setStatusText] = useState('Starting camera & face tracker...');

  useEffect(() => {
    poseConfigRef.current = poseConfig;
  }, [poseConfig]);

  useEffect(() => {
    facingModeRef.current = facingMode;
    smootherRef.current.reset();
  }, [facingMode]);

  // Preload/switch active overlay image instantly without resetting camera stream
  useEffect(() => {
    let cancelled = false;
    if (!overlayUrl) {
      activeOverlayImgRef.current = null;
      return;
    }

    const cached = overlayCacheRef.current.get(overlayUrl);
    if (cached && cached.complete) {
      activeOverlayImgRef.current = cached;
      return;
    }

    loadCorsSafeImage(overlayUrl)
      .then((img) => {
        if (!cancelled) {
          overlayCacheRef.current.set(overlayUrl, img);
          activeOverlayImgRef.current = img;
        }
      })
      .catch(() => {
        if (!cancelled) {
          activeOverlayImgRef.current = null;
        }
      });

    return () => {
      cancelled = true;
    };
  }, [overlayUrl]);

  const stopMediaStream = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore track shutdown error
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    smootherRef.current.reset();
    lastRawLandmarksRef.current = null;
    setCameraReady(false);
  }, []);

  const startCameraStream = useCallback(
    async (targetFacing: 'user' | 'environment') => {
      stopMediaStream();
      setCameraError(null);
      setStatus('initializing');
      setStatusText('Requesting camera permission...');

      if (
        typeof window !== 'undefined' &&
        !window.isSecureContext &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1'
      ) {
        setCameraError(
          'Live camera requires HTTPS. You can still upload a selfie photo below.'
        );
        setStatus('error');
        return;
      }

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraError(
          'Camera access is unavailable in this browser. Try Photo Upload instead.'
        );
        setStatus('error');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) {
          stopMediaStream();
          return;
        }

        video.srcObject = stream;
        await video.play();

        if (!detectorRef.current) {
          detectorRef.current = new FaceLandmarkDetector();
        }
        setStatusText('Loading face detection model...');
        await detectorRef.current.ensureInitialized('VIDEO');

        setCameraReady(true);
        setStatus('no_face');
        setStatusText('Looking for your face...');
      } catch (err: unknown) {
        stopMediaStream();
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setCameraError(
            'Camera permission was denied. Allow camera access in browser settings or upload a selfie.'
          );
        } else if (
          errName === 'NotFoundError' ||
          errName === 'DevicesNotFoundError'
        ) {
          setCameraError(
            'No camera detected on this device. Upload a photo to try on glasses.'
          );
        } else {
          setCameraError(
            'Could not start camera preview. Please try again or upload a selfie.'
          );
        }
        setStatus('error');
      }
    },
    [stopMediaStream]
  );

  // Main live detection & Canvas overlay loop
  useEffect(() => {
    if (!cameraReady) return;
    let active = true;

    const renderFrame = async () => {
      if (!active) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const detector = detectorRef.current;

      if (
        video &&
        canvas &&
        detector &&
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        if (
          canvas.width !== video.videoWidth ||
          canvas.height !== video.videoHeight
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          const mirror = facingModeRef.current === 'user';
          drawNativeFrame(ctx, video, canvas.width, canvas.height, mirror);

          frameCounterRef.current += 1;
          if (frameCounterRef.current % 25 === 0) {
            lastLumaRef.current = estimateLumaFromCanvas(
              ctx,
              canvas.width,
              canvas.height
            );
          }

          const now = performance.now();
          if (
            now - lastInferenceAtRef.current >=
            minInferenceIntervalMsRef.current
          ) {
            const inferStart = performance.now();
            try {
              const result = await detector.detectVideoFrame(video, inferStart);
              const inferElapsed = performance.now() - inferStart;
              lastInferenceAtRef.current = performance.now();

              // Adapt processing frequency smoothly on slower mobile CPUs
              minInferenceIntervalMsRef.current =
                inferElapsed > 45 ? Math.min(90, Math.round(inferElapsed * 1.4)) : 28;

              const faces = result.faceLandmarks || [];
              if (faces.length > 0) {
                const primaryIdx = selectPrimaryFaceIndex(faces);
                const rawLandmarks = faces[primaryIdx];
                lastRawLandmarksRef.current = mirror
                  ? rawLandmarks.map((pt) => ({ ...pt, x: 1 - pt.x }))
                  : rawLandmarks;

                const overlayImg = activeOverlayImgRef.current;
                const naturalRatio =
                  overlayImg && overlayImg.naturalHeight > 0
                    ? poseConfigRef.current.aspectRatio ||
                      overlayImg.naturalWidth / overlayImg.naturalHeight
                    : poseConfigRef.current.aspectRatio;

                const pose = computeEyewearPose(
                  rawLandmarks,
                  canvas.width,
                  canvas.height,
                  { ...poseConfigRef.current, aspectRatio: naturalRatio },
                  mirror
                );

                const quality = assessFaceDetectionQuality(
                  faces,
                  canvas.width,
                  canvas.height,
                  pose,
                  lastLumaRef.current
                );
                if (now - lastStatusUpdateAtRef.current > 350) {
                  lastStatusUpdateAtRef.current = now;
                  setStatus(quality.status);
                  setStatusText(quality.message);
                }
              } else {
                smootherRef.current.reset();
                lastRawLandmarksRef.current = null;
                if (now - lastStatusUpdateAtRef.current > 350) {
                  lastStatusUpdateAtRef.current = now;
                  setStatus('no_face');
                  setStatusText(
                    lastLumaRef.current < 40
                      ? 'Low lighting detected. Move to brighter light.'
                      : 'Please look directly at the camera.'
                  );
                }
              }
            } catch {
              // Skip transient frame inference error
            }
          }

          // Always render the smoothed pose every display frame using latest product config
          if (lastRawLandmarksRef.current && activeOverlayImgRef.current) {
            const overlayImg = activeOverlayImgRef.current;
            const naturalRatio =
              overlayImg.naturalHeight > 0
                ? poseConfigRef.current.aspectRatio ||
                  overlayImg.naturalWidth / overlayImg.naturalHeight
                : poseConfigRef.current.aspectRatio;

            // Compute directly from already-mirrored landmarks if already mirrored
            const livePose = computeEyewearPose(
              lastRawLandmarksRef.current,
              canvas.width,
              canvas.height,
              { ...poseConfigRef.current, aspectRatio: naturalRatio },
              false
            );
            const smoothed = smootherRef.current.smooth(livePose);
            if (smoothed) {
              drawEyewearOverlay(ctx, overlayImg, smoothed);
            }
          }
        }
      }

      if (active) {
        rafIdRef.current = requestAnimationFrame(() => {
          void renderFrame();
        });
      }
    };

    rafIdRef.current = requestAnimationFrame(() => {
      void renderFrame();
    });

    return () => {
      active = false;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [cameraReady]);

  useEffect(() => {
    void startCameraStream('user');
    return () => {
      stopMediaStream();
      detectorRef.current?.dispose();
      detectorRef.current = null;
    };
  }, [startCameraStream, stopMediaStream]);

  const handleFlipCamera = useCallback(() => {
    const next = facingModeRef.current === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    void startCameraStream(next);
  }, [startCameraStream]);

  const captureSnapshot = useCallback((): CameraSnapshot | null => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || video.videoWidth <= 0 || video.videoHeight <= 0) {
      return null;
    }

    try {
      const compositeDataUrl = canvas.toDataURL('image/png');

      // Capture clean un-overlaid frame separately for accurate side-by-side comparison
      const cleanCanvas = document.createElement('canvas');
      cleanCanvas.width = video.videoWidth;
      cleanCanvas.height = video.videoHeight;
      const cleanCtx = cleanCanvas.getContext('2d');
      if (!cleanCtx) return null;

      drawNativeFrame(
        cleanCtx,
        video,
        cleanCanvas.width,
        cleanCanvas.height,
        facingModeRef.current === 'user'
      );

      const cleanFaceDataUrl = cleanCanvas.toDataURL('image/png');
      return {
        compositeDataUrl,
        cleanFaceDataUrl,
        landmarks: lastRawLandmarksRef.current
          ? lastRawLandmarksRef.current.map((p) => ({ ...p }))
          : null,
      };
    } catch {
      return null;
    }
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      stopCamera: stopMediaStream,
      flipCamera: handleFlipCamera,
      captureSnapshot,
    }),
    [stopMediaStream, handleFlipCamera, captureSnapshot]
  );

  return (
    <div className="relative w-full h-full bg-slate-950 rounded-3xl overflow-hidden border border-gold/30 flex items-center justify-center">
      {/* Hidden video element driving WebRTC frames */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="sr-only"
      />

      {/* Unified composited Canvas (video + transparent PNG eyewear overlay) */}
      <canvas
        ref={canvasRef}
        className={`w-full h-full object-cover ${cameraReady ? 'block' : 'hidden'}`}
      />

      {/* Initializing overlay */}
      {!cameraReady && !cameraError && (
        <div className="flex flex-col items-center justify-center text-center p-6 text-white gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
          <p className="text-sm font-medium">{statusText}</p>
        </div>
      )}

      {/* Camera permission / unavailable fallback */}
      {cameraError && (
        <div className="flex flex-col items-center justify-center text-center p-6 max-w-sm text-white gap-3">
          <div className="w-12 h-12 rounded-2xl bg-signature/20 border border-signature/40 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-signature" />
          </div>
          <p className="text-sm font-semibold">Camera Unavailable</p>
          <p className="text-xs text-white/80 leading-relaxed">{cameraError}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => void startCameraStream(facingMode)}
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold border border-white/20 transition-colors"
            >
              Retry Camera
            </button>
            <button
              type="button"
              onClick={onSwitchToPhotoMode}
              className="px-4 py-2 rounded-full bg-signature hover:bg-signature/90 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>
        </div>
      )}

      {/* Top status indicator + Camera Flip button */}
      {cameraReady && !cameraError && (
        <>
          <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border pointer-events-auto flex items-center gap-2 shadow-sm ${
                status === 'ready'
                  ? 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
                  : status === 'multiple_faces' || status === 'low_light'
                  ? 'bg-amber-950/75 border-amber-400/40 text-amber-200'
                  : 'bg-primary/80 border-gold/40 text-white'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  status === 'ready'
                    ? 'bg-emerald-400'
                    : status === 'multiple_faces' || status === 'low_light'
                    ? 'bg-amber-400'
                    : 'bg-signature animate-pulse'
                }`}
              />
              <span className="truncate max-w-[230px] sm:max-w-xs">{statusText}</span>
            </div>

            <button
              type="button"
              onClick={handleFlipCamera}
              className="pointer-events-auto w-10 h-10 rounded-full liquid-glass-dark text-white flex items-center justify-center hover:border-gold transition-colors active:scale-95"
              aria-label="Flip camera"
              title="Switch front/rear camera"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {onCapture && (
            <button
              type="button"
              onClick={() => {
                const snap = captureSnapshot();
                if (snap) onCapture(snap);
              }}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full liquid-glass-dark text-white text-xs font-semibold inline-flex items-center gap-2 border border-gold/45 hover:border-gold shadow-lg active:scale-95 transition-all"
              aria-label="Capture try-on preview"
            >
              <Camera className="w-4 h-4 text-gold" />
              <span>Capture</span>
            </button>
          )}
        </>
      )}
    </div>
  );
});
