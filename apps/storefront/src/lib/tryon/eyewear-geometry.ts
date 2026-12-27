import type {
  EyewearPose,
  FaceDetectionStatus,
  NormalizedLandmarkPoint,
  Point2D,
  TryOnPoseConfig,
} from './types';

// MediaPipe FaceMesh eye orbit landmark indices (eyelid corners & upper/lower lids)
// Using orbital contour landmarks stays rock-steady even during blinks or side glances.
export const EYE_A_INDICES = [33, 133, 159, 145] as const;
export const EYE_B_INDICES = [362, 263, 386, 374] as const;

function averageLandmarks(
  landmarks: NormalizedLandmarkPoint[],
  indices: readonly number[],
  width: number,
  height: number,
  mirror: boolean
): Point2D | null {
  let sumX = 0;
  let sumY = 0;
  let count = 0;

  for (const idx of indices) {
    const pt = landmarks[idx];
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
    const nx = mirror ? 1 - pt.x : pt.x;
    sumX += nx * width;
    sumY += pt.y * height;
    count++;
  }

  if (count === 0) return null;
  return { x: sumX / count, y: sumY / count };
}

export function extractEyeCenters(
  landmarks: NormalizedLandmarkPoint[],
  width: number,
  height: number,
  mirror: boolean
): { leftEye: Point2D; rightEye: Point2D } | null {
  if (!landmarks || landmarks.length < 390 || width <= 0 || height <= 0) {
    return null;
  }

  const eyeA = averageLandmarks(landmarks, EYE_A_INDICES, width, height, mirror);
  const eyeB = averageLandmarks(landmarks, EYE_B_INDICES, width, height, mirror);
  if (!eyeA || !eyeB) return null;

  // Sort strictly by X in viewer coordinates so dx >= 0 and atan2 stays within [-PI/2, PI/2]
  return eyeA.x <= eyeB.x
    ? { leftEye: eyeA, rightEye: eyeB }
    : { leftEye: eyeB, rightEye: eyeA };
}

export function computeEyewearPose(
  landmarks: NormalizedLandmarkPoint[],
  width: number,
  height: number,
  config: TryOnPoseConfig,
  mirror = false
): EyewearPose | null {
  const eyes = extractEyeCenters(landmarks, width, height, mirror);
  if (!eyes) return null;

  const { leftEye, rightEye } = eyes;
  const dx = rightEye.x - leftEye.x;
  const dy = rightEye.y - leftEye.y;
  const eyeDistance = Math.hypot(dx, dy);

  if (!Number.isFinite(eyeDistance) || eyeDistance < 4) {
    return null;
  }

  const angleRad = Math.atan2(dy, dx);
  const midpoint: Point2D = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
  };

  const safeRatio =
    Number.isFinite(config.aspectRatio) && config.aspectRatio > 0.2
      ? config.aspectRatio
      : 2.4;
  const safeScale =
    Number.isFinite(config.scaleFactor) && config.scaleFactor > 0.5
      ? config.scaleFactor
      : 2.15;

  const frameWidth = eyeDistance * safeScale;
  const frameHeight = frameWidth / safeRatio;

  // Offset in the head's rotated coordinate frame so tilt stays anchored on the bridge
  const localDx = (config.offsetX || 0) * frameWidth;
  const localDy = (config.offsetY || 0) * frameHeight;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  const center: Point2D = {
    x: midpoint.x + localDx * cos - localDy * sin,
    y: midpoint.y + localDx * sin + localDy * cos,
  };

  return {
    leftEye,
    rightEye,
    midpoint,
    center,
    eyeDistance,
    angleRad,
    frameWidth,
    frameHeight,
  };
}

export function selectPrimaryFaceIndex(
  faces: NormalizedLandmarkPoint[][]
): number {
  if (faces.length <= 1) return 0;

  let bestIdx = 0;
  let maxSpan = -1;
  for (let i = 0; i < faces.length; i++) {
    const eyes = extractEyeCenters(faces[i], 1000, 1000, false);
    if (!eyes) continue;
    const span = Math.hypot(
      eyes.rightEye.x - eyes.leftEye.x,
      eyes.rightEye.y - eyes.leftEye.y
    );
    if (span > maxSpan) {
      maxSpan = span;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function assessFaceDetectionQuality(
  faces: NormalizedLandmarkPoint[][],
  canvasWidth: number,
  canvasHeight: number,
  pose: EyewearPose | null,
  averageLuma?: number
): { status: FaceDetectionStatus; message: string } {
  if (!faces || faces.length === 0 || !pose) {
    return {
      status: 'no_face',
      message: 'Please look directly at the camera with your face centered.',
    };
  }

  const primary = faces[selectPrimaryFaceIndex(faces)];
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const pt of primary) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  if (minX < -0.02 || maxX > 1.02 || minY < -0.02 || maxY > 1.04) {
    return {
      status: 'out_of_bounds',
      message: 'Keep your full face inside the frame for accurate alignment.',
    };
  }

  const relativeEyeRatio =
    canvasWidth > 0 ? pose.eyeDistance / Math.min(canvasWidth, canvasHeight) : 0;
  if (relativeEyeRatio < 0.085) {
    return {
      status: 'too_far',
      message: 'Please move slightly closer to the camera.',
    };
  }

  if (averageLuma !== undefined && averageLuma < 40) {
    return {
      status: 'low_light',
      message: 'Low lighting detected. Move toward brighter light.',
    };
  }

  if (faces.length > 1) {
    return {
      status: 'multiple_faces',
      message: 'Multiple faces detected. Showing fit on primary face.',
    };
  }

  return {
    status: 'ready',
    message: 'Face aligned',
  };
}

export class PoseSmoother {
  private prev: EyewearPose | null = null;
  private readonly baseAlpha: number;

  constructor(baseAlpha = 0.42) {
    this.baseAlpha = baseAlpha;
  }

  reset() {
    this.prev = null;
  }

  smooth(next: EyewearPose | null): EyewearPose | null {
    if (!next) {
      this.prev = null;
      return null;
    }

    if (!this.prev) {
      this.prev = next;
      return next;
    }

    // Increase responsiveness smoothly when head moves rapidly, dampen micro-jitter when still
    const movement = Math.hypot(
      next.center.x - this.prev.center.x,
      next.center.y - this.prev.center.y
    );
    const adaptiveAlpha = Math.min(
      0.85,
      Math.max(this.baseAlpha, movement / Math.max(next.eyeDistance * 0.35, 1))
    );

    const lerp = (a: number, b: number) => a + (b - a) * adaptiveAlpha;

    const smoothed: EyewearPose = {
      leftEye: {
        x: lerp(this.prev.leftEye.x, next.leftEye.x),
        y: lerp(this.prev.leftEye.y, next.leftEye.y),
      },
      rightEye: {
        x: lerp(this.prev.rightEye.x, next.rightEye.x),
        y: lerp(this.prev.rightEye.y, next.rightEye.y),
      },
      midpoint: {
        x: lerp(this.prev.midpoint.x, next.midpoint.x),
        y: lerp(this.prev.midpoint.y, next.midpoint.y),
      },
      center: {
        x: lerp(this.prev.center.x, next.center.x),
        y: lerp(this.prev.center.y, next.center.y),
      },
      eyeDistance: lerp(this.prev.eyeDistance, next.eyeDistance),
      angleRad: lerp(this.prev.angleRad, next.angleRad),
      frameWidth: lerp(this.prev.frameWidth, next.frameWidth),
      frameHeight: lerp(this.prev.frameHeight, next.frameHeight),
    };

    this.prev = smoothed;
    return smoothed;
  }
}

export function estimateLumaFromCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): number {
  if (width <= 0 || height <= 0) return 128;
  try {
    // Sample central 3x3 sparse patch or small grid for low overhead
    const sampleW = Math.min(32, width);
    const sampleH = Math.min(32, height);
    const startX = Math.max(0, Math.floor((width - sampleW) / 2));
    const startY = Math.max(0, Math.floor((height - sampleH) / 2));
    const { data } = ctx.getImageData(startX, startY, sampleW, sampleH);
    let total = 0;
    let pixels = 0;
    for (let i = 0; i < data.length; i += 16) {
      total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      pixels++;
    }
    return pixels > 0 ? total / pixels : 128;
  } catch {
    return 128;
  }
}
