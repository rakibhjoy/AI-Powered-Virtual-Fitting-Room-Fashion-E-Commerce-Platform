import { describe, expect, it } from "vitest";
import {
  computeGarmentTransform,
  computeObjectCoverRect,
  extractBodyPoseLandmarks,
  POSE_IDX,
  projectLandmarkToScreen,
  smoothPoseLandmarks,
} from "../src/utils/garmentGeometry";
import { LandmarkPoint } from "../src/types";

function makeMockPose(overrides: Partial<Record<number, LandmarkPoint>> = {}): LandmarkPoint[] {
  const arr: LandmarkPoint[] = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.95,
  }));
  arr[POSE_IDX.LEFT_SHOULDER] = { x: 0.62, y: 0.28, z: -0.05, visibility: 0.98 };
  arr[POSE_IDX.RIGHT_SHOULDER] = { x: 0.38, y: 0.28, z: -0.05, visibility: 0.98 };
  arr[POSE_IDX.LEFT_ELBOW] = { x: 0.68, y: 0.45, z: -0.02, visibility: 0.92 };
  arr[POSE_IDX.RIGHT_ELBOW] = { x: 0.32, y: 0.45, z: -0.02, visibility: 0.92 };
  arr[POSE_IDX.LEFT_WRIST] = { x: 0.70, y: 0.60, z: 0, visibility: 0.9 };
  arr[POSE_IDX.RIGHT_WRIST] = { x: 0.30, y: 0.60, z: 0, visibility: 0.9 };
  arr[POSE_IDX.LEFT_HIP] = { x: 0.58, y: 0.62, z: 0, visibility: 0.95 };
  arr[POSE_IDX.RIGHT_HIP] = { x: 0.42, y: 0.62, z: 0, visibility: 0.95 };

  for (const [k, v] of Object.entries(overrides)) {
    if (v) arr[Number(k)] = v;
  }
  return arr;
}

describe("garmentGeometry pose & landmark math", () => {
  it("extracts shoulders, hips, body center, and horizontal shoulder angle", () => {
    const pose = extractBodyPoseLandmarks(makeMockPose());
    expect(pose).not.toBeNull();
    expect(pose!.shoulderWidthNorm).toBeCloseTo(0.24, 2);
    expect(pose!.bodyCenter.x).toBeCloseTo(0.5, 2);
    expect(pose!.bodyCenter.y).toBeCloseTo(0.45, 2);
    expect(Math.abs(pose!.shoulderAngleRad)).toBeLessThan(0.01);
  });

  it("returns null when shoulders have low visibility", () => {
    const pose = extractBodyPoseLandmarks(
      makeMockPose({
        [POSE_IDX.LEFT_SHOULDER]: { x: 0.6, y: 0.3, z: 0, visibility: 0.1 },
      })
    );
    expect(pose).toBeNull();
  });

  it("smooths consecutive poses with exponential moving average", () => {
    const p1 = extractBodyPoseLandmarks(makeMockPose())!;
    const p2 = extractBodyPoseLandmarks(
      makeMockPose({
        [POSE_IDX.LEFT_SHOULDER]: { x: 0.72, y: 0.28, z: 0, visibility: 0.98 },
      })
    )!;
    const smoothed = smoothPoseLandmarks(p1, p2, 0.5);
    expect(smoothed.leftShoulder.x).toBeCloseTo(0.67, 2);
  });

  it("computes torso, full dress, and lower trouser transforms accurately", () => {
    const pose = extractBodyPoseLandmarks(makeMockPose())!;

    const torso = computeGarmentTransform(pose, 1000, 1000, { anchor: "torso", widthScale: 1.6, heightScale: 1.4 });
    expect(torso.centerX).toBeCloseTo(500, 0);
    expect(torso.width).toBeCloseTo(240 * 1.6 * 1.05, 0);

    const dress = computeGarmentTransform(pose, 1000, 1000, { anchor: "full", widthScale: 1.6, heightScale: 2.0 });
    expect(dress.height).toBeGreaterThan(torso.height);

    const trousers = computeGarmentTransform(pose, 1000, 1000, { anchor: "lower", widthScale: 1.7, heightScale: 2.0 });
    expect(trousers.centerY).toBeGreaterThan(torso.centerY);
  });

  it("projects iPhone portrait object-cover and object-contain coordinates accurately", () => {
    // Simulated landscape camera stream (1280x720) inside iPhone 16 Pro Max portrait viewport (440x680)
    const coverRect = computeObjectCoverRect(1280, 720, 440, 680, "cover");
    expect(coverRect.renderH).toBe(680);
    expect(coverRect.renderW).toBeCloseTo(680 * (1280 / 720), 1);
    expect(coverRect.offsetX).toBeLessThan(0);

    const containRect = computeObjectCoverRect(960, 720, 440, 680, "contain");
    expect(containRect.renderW).toBe(440);
    expect(containRect.offsetY).toBeGreaterThan(0);

    // Center of body (nx=0.5, ny=0.5) must project to exact screen center (220, 340) in both modes
    const center = projectLandmarkToScreen(0.5, 0.5, containRect, true);
    expect(center.x).toBeCloseTo(220, 1);
    expect(center.y).toBeCloseTo(340, 1);
  });
});

