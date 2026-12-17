import { BodyPoseLandmarks, GarmentAssetMetadata, LandmarkPoint } from "../types";

// MediaPipe Pose Landmark indices
export const POSE_IDX = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
} as const;

export interface Point2D {
  x: number;
  y: number;
}

export interface GarmentQuad {
  tl: Point2D;
  tr: Point2D;
  br: Point2D;
  bl: Point2D;
}

export interface VideoViewportRect {
  renderW: number;
  renderH: number;
  offsetX: number;
  offsetY: number;
}

export interface GarmentTransform {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  rotationRad: number;
}

export interface FitAdjustments {
  scaleMultiplier: number; // 0.75 - 1.35
  verticalOffsetPx: number; // -80 to +80
  opacity: number; // 0.5 - 1.0
}

export const DEFAULT_FIT_ADJUSTMENTS: FitAdjustments = {
  scaleMultiplier: 1.05,
  verticalOffsetPx: 0,
  opacity: 1.0,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(a: LandmarkPoint, b: LandmarkPoint, t: number): LandmarkPoint {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    visibility: lerp(a.visibility ?? 1, b.visibility ?? 1, t),
  };
}

export type VideoFitMode = "contain" | "cover";

/**
 * Computes the exact CSS `object-contain` or `object-cover` rendered rectangle of a `<video>`
 * inside a container box (`displayW x displayH`).
 *
 * Using `contain` on mobile prevents iOS Safari from zooming/cropping the front camera,
 * while keeping every body landmark pixel-locked to the rendered video frame.
 */
export function computeObjectCoverRect(
  videoWidth: number,
  videoHeight: number,
  displayW: number,
  displayH: number,
  fitMode: VideoFitMode = "contain"
): VideoViewportRect {
  if (!videoWidth || !videoHeight || !displayW || !displayH) {
    return { renderW: displayW, renderH: displayH, offsetX: 0, offsetY: 0 };
  }

  const videoAspect = videoWidth / videoHeight;
  const boxAspect = displayW / displayH;

  if (fitMode === "contain") {
    if (videoAspect > boxAspect) {
      const renderW = displayW;
      const renderH = displayW / videoAspect;
      const offsetY = (displayH - renderH) / 2;
      return { renderW, renderH, offsetX: 0, offsetY };
    } else {
      const renderH = displayH;
      const renderW = displayH * videoAspect;
      const offsetX = (displayW - renderW) / 2;
      return { renderW, renderH, offsetX, offsetY: 0 };
    }
  }

  if (videoAspect > boxAspect) {
    const renderH = displayH;
    const renderW = displayH * videoAspect;
    const offsetX = (displayW - renderW) / 2;
    return { renderW, renderH, offsetX, offsetY: 0 };
  } else {
    const renderW = displayW;
    const renderH = displayW / videoAspect;
    const offsetY = (displayH - renderH) / 2;
    return { renderW, renderH, offsetX: 0, offsetY };
  }
}

/**
 * Projects a normalized MediaPipe landmark (0..1, 0..1) into exact container screen pixels,
 * matching the `<video>` element's `object-cover` crop and front-camera mirroring pixel-for-pixel.
 */
export function projectLandmarkToScreen(
  nx: number,
  ny: number,
  viewport: VideoViewportRect,
  mirrored: boolean
): { x: number; y: number } {
  const mx = mirrored ? 1 - nx : nx;
  return {
    x: viewport.offsetX + mx * viewport.renderW,
    y: viewport.offsetY + ny * viewport.renderH,
  };
}

/**
 * Extracts structured body landmarks, shoulder angle, torso dimensions, and body orientation
 * from MediaPipe PoseLandmarker's 33 normalized landmarks.
 */
export function extractBodyPoseLandmarks(rawLandmarks: LandmarkPoint[]): BodyPoseLandmarks | null {
  if (!rawLandmarks || rawLandmarks.length <= POSE_IDX.RIGHT_HIP) {
    return null;
  }

  const nose = rawLandmarks[POSE_IDX.NOSE];
  const leftShoulder = rawLandmarks[POSE_IDX.LEFT_SHOULDER];
  const rightShoulder = rawLandmarks[POSE_IDX.RIGHT_SHOULDER];
  const leftElbow = rawLandmarks[POSE_IDX.LEFT_ELBOW];
  const rightElbow = rawLandmarks[POSE_IDX.RIGHT_ELBOW];
  const leftWrist = rawLandmarks[POSE_IDX.LEFT_WRIST];
  const rightWrist = rawLandmarks[POSE_IDX.RIGHT_WRIST];
  let leftHip = rawLandmarks[POSE_IDX.LEFT_HIP];
  let rightHip = rawLandmarks[POSE_IDX.RIGHT_HIP];

  const shoulderVis = Math.min(leftShoulder.visibility ?? 1, rightShoulder.visibility ?? 1);
  if (shoulderVis < 0.15) {
    return null;
  }

  const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;

  const dx = leftShoulder.x - rightShoulder.x;
  const dy = leftShoulder.y - rightShoulder.y;
  const shoulderWidthNorm = Math.hypot(dx, dy);

  if (shoulderWidthNorm < 0.04) {
    return null;
  }

  // Estimate anatomical hips when user is framed chest/waist-up on mobile/webcam
  const hipsVisible =
    (leftHip.visibility ?? 0) >= 0.35 &&
    (rightHip.visibility ?? 0) >= 0.35 &&
    leftHip.y > shoulderMidY + shoulderWidthNorm * 0.55 &&
    leftHip.y <= 1.25 &&
    rightHip.y <= 1.25;

  if (!hipsVisible) {
    const estTorsoLen = shoulderWidthNorm * 1.45;
    const estHipHalfW = shoulderWidthNorm * 0.36;
    leftHip = {
      x: shoulderMidX + (dx >= 0 ? estHipHalfW : -estHipHalfW),
      y: shoulderMidY + estTorsoLen,
      z: leftShoulder.z,
      visibility: 0.6,
    };
    rightHip = {
      x: shoulderMidX - (dx >= 0 ? estHipHalfW : -estHipHalfW),
      y: shoulderMidY + estTorsoLen,
      z: rightShoulder.z,
      visibility: 0.6,
    };
  }

  const hipMidX = (leftHip.x + rightHip.x) / 2;
  const hipMidY = (leftHip.y + rightHip.y) / 2;

  const torsoHeightNorm = Math.max(
    shoulderWidthNorm * 1.15,
    Math.hypot(hipMidX - shoulderMidX, hipMidY - shoulderMidY)
  );

  // Guaranteed non-inverted shoulder tilt angle
  const pLeft = leftShoulder.x <= rightShoulder.x ? leftShoulder : rightShoulder;
  const pRight = leftShoulder.x <= rightShoulder.x ? rightShoulder : leftShoulder;
  const shoulderAngleRad = Math.atan2(pRight.y - pLeft.y, Math.max(0.001, pRight.x - pLeft.x));

  const dz = (leftShoulder.z ?? 0) - (rightShoulder.z ?? 0);
  const bodyOrientationDeg = Math.round((Math.atan2(dz, Math.max(shoulderWidthNorm, 0.05)) * 180) / Math.PI);

  const confidence = Number(
    (
      ((leftShoulder.visibility ?? 1) +
        (rightShoulder.visibility ?? 1) +
        (leftHip.visibility ?? 0.6) +
        (rightHip.visibility ?? 0.6)) /
      4
    ).toFixed(2)
  );

  // Compute anatomical cervical neck base from shoulder midpoint + nose vector
  const neck: LandmarkPoint = {
    x: nose ? shoulderMidX * 0.72 + nose.x * 0.28 : shoulderMidX,
    y: nose
      ? shoulderMidY - Math.max(shoulderWidthNorm * 0.14, (shoulderMidY - nose.y) * 0.25)
      : shoulderMidY - shoulderWidthNorm * 0.16,
    z: ((leftShoulder.z ?? 0) + (rightShoulder.z ?? 0)) / 2,
    visibility: shoulderVis,
  };

  // Normalized camera-distance body scale (1.0 ≈ ideal mid-range framing where shoulderWidthNorm ≈ 0.26)
  const bodyScale = Number((shoulderWidthNorm / 0.26).toFixed(2));

  return {
    nose,
    neck,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftWrist,
    rightWrist,
    leftHip,
    rightHip,
    bodyCenter: {
      x: (shoulderMidX + hipMidX) / 2,
      y: (shoulderMidY + hipMidY) / 2,
    },
    shoulderAngleRad,
    shoulderWidthNorm,
    torsoHeightNorm,
    bodyScale,
    bodyOrientationDeg,
    confidence,
  };
}

/**
 * Exponential moving average smoothing for fluid, jitter-free garment tracking.
 */
export function smoothPoseLandmarks(
  prev: BodyPoseLandmarks | null,
  next: BodyPoseLandmarks,
  alpha = 0.45
): BodyPoseLandmarks {
  if (!prev) return next;

  return {
    nose: prev.nose && next.nose ? lerpPoint(prev.nose, next.nose, alpha) : next.nose,
    leftShoulder: lerpPoint(prev.leftShoulder, next.leftShoulder, alpha),
    rightShoulder: lerpPoint(prev.rightShoulder, next.rightShoulder, alpha),
    leftElbow: lerpPoint(prev.leftElbow, next.leftElbow, alpha),
    rightElbow: lerpPoint(prev.rightElbow, next.rightElbow, alpha),
    leftWrist: lerpPoint(prev.leftWrist, next.leftWrist, alpha),
    rightWrist: lerpPoint(prev.rightWrist, next.rightWrist, alpha),
    leftHip: lerpPoint(prev.leftHip, next.leftHip, alpha),
    rightHip: lerpPoint(prev.rightHip, next.rightHip, alpha),
    bodyCenter: {
      x: lerp(prev.bodyCenter.x, next.bodyCenter.x, alpha),
      y: lerp(prev.bodyCenter.y, next.bodyCenter.y, alpha),
    },
    shoulderAngleRad: lerp(prev.shoulderAngleRad, next.shoulderAngleRad, alpha),
    shoulderWidthNorm: lerp(prev.shoulderWidthNorm, next.shoulderWidthNorm, alpha),
    torsoHeightNorm: lerp(prev.torsoHeightNorm, next.torsoHeightNorm, alpha),
    bodyOrientationDeg: Math.round(lerp(prev.bodyOrientationDeg, next.bodyOrientationDeg, alpha)),
    confidence: next.confidence,
  };
}

/**
 * Computes tailored pixel-space garment transform locked directly onto the user's
 * shoulder seam / neckline (for upper-body & dresses) or hip waistband (for trousers),
 * using exact `object-cover` screen coordinates.
 */
export function computeGarmentTransform(
  pose: BodyPoseLandmarks,
  displayWidth: number,
  displayHeight: number,
  metadata: GarmentAssetMetadata = {},
  mirrored = true,
  adjustments: FitAdjustments = DEFAULT_FIT_ADJUSTMENTS,
  videoWidth?: number,
  videoHeight?: number,
  garmentAspectRatio?: number,
  fitMode: VideoFitMode = "contain"
): GarmentTransform {
  const viewport = computeObjectCoverRect(
    videoWidth || displayWidth,
    videoHeight || displayHeight,
    displayWidth,
    displayHeight,
    fitMode
  );

  const ls = projectLandmarkToScreen(pose.leftShoulder.x, pose.leftShoulder.y, viewport, mirrored);
  const rs = projectLandmarkToScreen(pose.rightShoulder.x, pose.rightShoulder.y, viewport, mirrored);
  const lh = projectLandmarkToScreen(pose.leftHip.x, pose.leftHip.y, viewport, mirrored);
  const rh = projectLandmarkToScreen(pose.rightHip.x, pose.rightHip.y, viewport, mirrored);

  const shoulderMidX = (ls.x + rs.x) / 2;
  const shoulderMidY = (ls.y + rs.y) / 2;
  const hipMidX = (lh.x + rh.x) / 2;
  const hipMidY = (lh.y + rh.y) / 2;

  const shoulderPx = Math.max(44, Math.hypot(ls.x - rs.x, ls.y - rs.y));
  const hipPx = Math.max(38, Math.hypot(lh.x - rh.x, lh.y - rh.y));
  const torsoPx = Math.max(shoulderPx * 1.15, Math.hypot(hipMidX - shoulderMidX, hipMidY - shoulderMidY));

  // Always compute tilt from screen-left shoulder -> screen-right shoulder so it never flips
  const screenLeft = ls.x <= rs.x ? ls : rs;
  const screenRight = ls.x <= rs.x ? rs : ls;
  const angleRad = Math.max(
    -0.55,
    Math.min(0.55, Math.atan2(screenRight.y - screenLeft.y, Math.max(1, screenRight.x - screenLeft.x)))
  );

  const anchor = metadata.anchor || "torso";
  const widthScale = (metadata.widthScale ?? 1.6) * adjustments.scaleMultiplier;
  const heightScale = (metadata.heightScale ?? 1.38) * adjustments.scaleMultiplier;

  if (anchor === "lower") {
    // Trousers / Jeans: lock waistband directly onto the user's hip line
    const width = Math.max(hipPx * 1.55, shoulderPx * 1.05) * adjustments.scaleMultiplier;
    const rawHeight = torsoPx * heightScale;
    const height = garmentAspectRatio
      ? (width / garmentAspectRatio) * 0.72 + rawHeight * 0.28
      : rawHeight;
    // Waistband is ~4% from top of trousers PNG
    const waistTopRatio = 0.05;
    return {
      centerX: hipMidX,
      centerY: hipMidY + height * (0.5 - waistTopRatio) + adjustments.verticalOffsetPx,
      width,
      height,
      rotationRad: angleRad * 0.45,
    };
  }

  if (anchor === "full") {
    // Dresses / Trench Coats: lock shoulder straps / collar directly onto user's shoulder line
    const width = shoulderPx * widthScale;
    const rawHeight = torsoPx * heightScale;
    const height = garmentAspectRatio
      ? (width / garmentAspectRatio) * 0.7 + rawHeight * 0.3
      : rawHeight;
    const shoulderTopRatio = 0.09;
    return {
      centerX: shoulderMidX * 0.65 + hipMidX * 0.35,
      centerY: shoulderMidY + height * (0.5 - shoulderTopRatio) + adjustments.verticalOffsetPx,
      width,
      height,
      rotationRad: angleRad,
    };
  }

  // Upper-body garments (T-shirts, Shirts, Blazers, Leather/Denim Jackets, Hoodies):
  // Lock the garment's shoulder seam directly onto the user's (shoulderMidX, shoulderMidY)!
  const width = shoulderPx * widthScale;
  const rawHeight = torsoPx * heightScale;
  const height = garmentAspectRatio
    ? (width / garmentAspectRatio) * 0.72 + rawHeight * 0.28
    : rawHeight;

  // How far down from the top of the garment PNG the shoulder seam sits:
  // Hoodies have a hood extending above the shoulders (~22%), shirts/jackets/tees (~13%)
  const isHooded = (metadata.yOffsetRatio ?? -0.15) <= -0.2;
  const shoulderTopRatio = isHooded ? 0.22 : 0.13;

  // Center X tracks slightly toward torso centerline between shoulders and hips
  const centerX = shoulderMidX * 0.72 + hipMidX * 0.28;
  const centerY = shoulderMidY + height * (0.5 - shoulderTopRatio) + adjustments.verticalOffsetPx;

  return {
    centerX,
    centerY,
    width,
    height,
    rotationRad: angleRad,
  };
}
