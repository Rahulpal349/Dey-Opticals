import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import {
  extractEyeCenters,
  computeEyewearPose,
  selectPrimaryFaceIndex,
  assessFaceDetectionQuality,
  PoseSmoother,
} from '../apps/storefront/src/lib/tryon/eyewear-geometry';
import type { NormalizedLandmarkPoint } from '../apps/storefront/src/lib/tryon/types';
import {
  isValidPngBuffer,
  buildSafeTryOnOverlayPath,
  TRYON_ASSETS_BUCKET,
  MAX_TRYON_PNG_BYTES,
} from '../apps/admin/src/lib/storage-validation';

function buildSyntheticFaceLandmarks(
  eye1: { x: number; y: number },
  eye2: { x: number; y: number }
): NormalizedLandmarkPoint[] {
  const landmarks: NormalizedLandmarkPoint[] = Array.from(
    { length: 478 },
    () => ({ x: 0.5, y: 0.5 })
  );

  // Orbit A indices: 33, 133, 159, 145
  landmarks[33] = { x: eye1.x - 0.03, y: eye1.y };
  landmarks[133] = { x: eye1.x + 0.03, y: eye1.y };
  landmarks[159] = { x: eye1.x, y: eye1.y - 0.015 };
  landmarks[145] = { x: eye1.x, y: eye1.y + 0.015 };

  // Orbit B indices: 362, 263, 386, 374
  landmarks[362] = { x: eye2.x - 0.03, y: eye2.y };
  landmarks[263] = { x: eye2.x + 0.03, y: eye2.y };
  landmarks[386] = { x: eye2.x, y: eye2.y - 0.015 };
  landmarks[374] = { x: eye2.x, y: eye2.y + 0.015 };

  // Inner face envelope within bounds
  landmarks[10] = { x: 0.5, y: 0.2 };
  landmarks[152] = { x: 0.5, y: 0.85 };
  landmarks[234] = { x: 0.3, y: 0.5 };
  landmarks[454] = { x: 0.7, y: 0.5 };

  return landmarks;
}

describe('2D Virtual Try-On Eye Geometry & Smoothing Engine', () => {
  it('maintains non-inverted left/right eye ordering in both normal and mirrored mode', () => {
    const face = buildSyntheticFaceLandmarks(
      { x: 0.4, y: 0.45 },
      { x: 0.6, y: 0.45 }
    );

    const normal = extractEyeCenters(face, 1000, 800, false);
    expect(normal).not.toBeNull();
    expect(normal!.leftEye.x).toBeCloseTo(400);
    expect(normal!.rightEye.x).toBeCloseTo(600);

    const mirrored = extractEyeCenters(face, 1000, 800, true);
    expect(mirrored).not.toBeNull();
    expect(mirrored!.leftEye.x).toBeCloseTo(400);
    expect(mirrored!.rightEye.x).toBeCloseTo(600);
  });

  it('computes midpoint, eye distance, proportional height, head roll, and rotated offsets accurately', () => {
    const face = buildSyntheticFaceLandmarks(
      { x: 0.4, y: 0.4 },
      { x: 0.6, y: 0.5 }
    );

    const pose = computeEyewearPose(
      face,
      1000,
      1000,
      {
        aspectRatio: 2.5,
        scaleFactor: 2.0,
        offsetX: 0,
        offsetY: 0.1,
      },
      false
    );

    expect(pose).not.toBeNull();
    expect(pose!.midpoint.x).toBeCloseTo(500);
    expect(pose!.midpoint.y).toBeCloseTo(450);

    const expectedEyeDistance = Math.hypot(200, 100);
    expect(pose!.eyeDistance).toBeCloseTo(expectedEyeDistance);
    expect(pose!.frameWidth).toBeCloseTo(expectedEyeDistance * 2.0);
    expect(pose!.frameHeight).toBeCloseTo((expectedEyeDistance * 2.0) / 2.5);

    const expectedAngle = Math.atan2(100, 200);
    expect(pose!.angleRad).toBeCloseTo(expectedAngle);
    expect(Math.abs(pose!.angleRad)).toBeLessThan(Math.PI / 2);

    // Rotated vertical offset shifts X leftward slightly when head tilts downward-right
    expect(pose!.center.x).toBeLessThan(pose!.midpoint.x);
    expect(pose!.center.y).toBeGreaterThan(pose!.midpoint.y);
  });

  it('smooths pose jitter and resets when tracking drops', () => {
    const smoother = new PoseSmoother(0.5);
    const faceA = buildSyntheticFaceLandmarks(
      { x: 0.4, y: 0.45 },
      { x: 0.6, y: 0.45 }
    );
    const faceB = buildSyntheticFaceLandmarks(
      { x: 0.42, y: 0.45 },
      { x: 0.62, y: 0.45 }
    );
    const poseA = computeEyewearPose(faceA, 1000, 1000, {
      aspectRatio: 2.4,
      scaleFactor: 2.15,
      offsetX: 0,
      offsetY: 0,
    });
    const poseB = computeEyewearPose(faceB, 1000, 1000, {
      aspectRatio: 2.4,
      scaleFactor: 2.15,
      offsetX: 0,
      offsetY: 0,
    });

    const first = smoother.smooth(poseA);
    const second = smoother.smooth(poseB);
    expect(first!.center.x).toBeCloseTo(500);
    expect(second!.center.x).toBeGreaterThan(500);
    expect(second!.center.x).toBeLessThan(520);

    expect(smoother.smooth(null)).toBeNull();
  });

  it('detects quality issues (no face, too far, out of bounds, low light, multiple faces) and picks primary face', () => {
    expect(assessFaceDetectionQuality([], 640, 480, null).status).toBe('no_face');

    const closeFace = buildSyntheticFaceLandmarks(
      { x: 0.35, y: 0.45 },
      { x: 0.65, y: 0.45 }
    );
    const farFace = buildSyntheticFaceLandmarks(
      { x: 0.48, y: 0.45 },
      { x: 0.52, y: 0.45 }
    );

    const cfg = { aspectRatio: 2.4, scaleFactor: 2.15, offsetX: 0, offsetY: 0 };
    const closePose = computeEyewearPose(closeFace, 640, 480, cfg)!;
    const farPose = computeEyewearPose(farFace, 640, 480, cfg)!;

    expect(assessFaceDetectionQuality([farFace], 640, 480, farPose).status).toBe(
      'too_far'
    );
    expect(
      assessFaceDetectionQuality([closeFace], 640, 480, closePose, 25).status
    ).toBe('low_light');
    expect(
      assessFaceDetectionQuality([farFace, closeFace], 640, 480, closePose, 128)
        .status
    ).toBe('multiple_faces');
    expect(selectPrimaryFaceIndex([farFace, closeFace])).toBe(1);
    expect(
      assessFaceDetectionQuality([closeFace], 640, 480, closePose, 128).status
    ).toBe('ready');
  });
});

describe('Try-On PNG asset validation & admin endpoint security', () => {
  it('validates PNG signatures and rejects non-PNG buffers', () => {
    const validPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
    ]);
    expect(isValidPngBuffer(validPng)).toBe(true);
    expect(
      isValidPngBuffer(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]))
    ).toBe(false);
    expect(TRYON_ASSETS_BUCKET).toBe('tryon-assets');
    expect(MAX_TRYON_PNG_BYTES).toBe(2 * 1024 * 1024);
    expect(buildSafeTryOnOverlayPath('../../Ray Ban!.png', 't1')).toBe(
      'overlays/t1-ray-ban.png'
    );
  });

  it('guards /api/products/tryon-upload with requireAdmin and PNG validation', () => {
    const routePath = path.resolve(
      __dirname,
      '../apps/admin/src/app/api/products/tryon-upload/route.ts'
    );
    const source = fs.readFileSync(routePath, 'utf8');
    expect(source).toContain('requireAdmin');
    expect(source).toContain('isValidPngBuffer');
    expect(source).toContain('TRYON_ASSETS_BUCKET');
  });
});
