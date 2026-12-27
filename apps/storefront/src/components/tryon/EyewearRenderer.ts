import { computeEyewearPose } from '@/lib/tryon/eyewear-geometry';
import type {
  EyewearPose,
  NormalizedLandmarkPoint,
  TryOnPoseConfig,
} from '@/lib/tryon/types';

export function drawEyewearOverlay(
  ctx: CanvasRenderingContext2D,
  overlayImage: HTMLImageElement,
  pose: EyewearPose
) {
  if (
    !overlayImage.complete ||
    overlayImage.naturalWidth <= 0 ||
    pose.frameWidth <= 0 ||
    pose.frameHeight <= 0
  ) {
    return;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(pose.center.x, pose.center.y);
  ctx.rotate(pose.angleRad);
  ctx.drawImage(
    overlayImage,
    -pose.frameWidth / 2,
    -pose.frameHeight / 2,
    pose.frameWidth,
    pose.frameHeight
  );
  ctx.restore();
}

export function drawNativeFrame(
  ctx: CanvasRenderingContext2D,
  source: HTMLVideoElement | HTMLImageElement,
  width: number,
  height: number,
  mirror: boolean
) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, width, height);
  ctx.restore();
}

export function renderStaticTryOnComposite(
  canvas: HTMLCanvasElement,
  faceImage: HTMLImageElement,
  landmarks: NormalizedLandmarkPoint[] | null,
  overlayImage: HTMLImageElement | null,
  poseConfig: TryOnPoseConfig
): EyewearPose | null {
  const srcW = faceImage.naturalWidth || 640;
  const srcH = faceImage.naturalHeight || 480;
  const maxSide = 1200;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawNativeFrame(ctx, faceImage, width, height, false);

  if (!landmarks || !overlayImage) return null;

  // Prefer natural PNG dimensions ratio when loaded so frame proportions stay distortion-free
  const effectiveAspect =
    overlayImage.naturalWidth > 0 && overlayImage.naturalHeight > 0
      ? poseConfig.aspectRatio || overlayImage.naturalWidth / overlayImage.naturalHeight
      : poseConfig.aspectRatio;

  const pose = computeEyewearPose(
    landmarks,
    width,
    height,
    { ...poseConfig, aspectRatio: effectiveAspect },
    false
  );

  if (pose) {
    drawEyewearOverlay(ctx, overlayImage, pose);
  }

  return pose;
}

export function loadCorsSafeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error(`Unable to load image asset from ${src}`));
    img.src = src;
  });
}

export function triggerPngDownload(dataUrl: string, fileName: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
