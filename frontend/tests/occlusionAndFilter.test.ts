import { describe, expect, it } from "vitest";
import { computeForegroundArmOcclusion } from "../src/utils/armOcclusion";
import { extractBodyPoseLandmarks, POSE_IDX } from "../src/utils/garmentGeometry";
import { PoseOneEuroFilterBank } from "../src/utils/oneEuroFilter";
import { LandmarkPoint } from "../src/types";

function makePose(overrides: Partial<Record<number, LandmarkPoint>> = {}): LandmarkPoint[] {
  const arr: LandmarkPoint[] = Array.from({ length: 33 }, () => ({
    x: 0.5,
    y: 0.5,
    z: 0,
    visibility: 0.95,
  }));
  arr[POSE_IDX.NOSE] = { x: 0.5, y: 0.16, z: -0.1, visibility: 0.99 };
  arr[POSE_IDX.LEFT_SHOULDER] = { x: 0.63, y: 0.28, z: 0.0, visibility: 0.98 };
  arr[POSE_IDX.RIGHT_SHOULDER] = { x: 0.37, y: 0.28, z: 0.0, visibility: 0.98 };
  arr[POSE_IDX.LEFT_ELBOW] = { x: 0.72, y: 0.48, z: 0.02, visibility: 0.92 };
  arr[POSE_IDX.RIGHT_ELBOW] = { x: 0.28, y: 0.48, z: 0.02, visibility: 0.92 };
  arr[POSE_IDX.LEFT_WRIST] = { x: 0.76, y: 0.66, z: 0.03, visibility: 0.9 };
  arr[POSE_IDX.RIGHT_WRIST] = { x: 0.24, y: 0.66, z: 0.03, visibility: 0.9 };
  arr[POSE_IDX.LEFT_HIP] = { x: 0.59, y: 0.62, z: 0.0, visibility: 0.95 };
  arr[POSE_IDX.RIGHT_HIP] = { x: 0.41, y: 0.62, z: 0.0, visibility: 0.95 };

  for (const [k, v] of Object.entries(overrides)) {
    if (v) arr[Number(k)] = v;
  }
  return arr;
}

describe("One-Euro Filter & Neck/Scale Extraction", () => {
  it("extracts anatomical neck and camera-distance bodyScale", () => {
    const closePose = extractBodyPoseLandmarks(makePose())!;
    expect(closePose.neck).toBeDefined();
    expect(closePose.neck!.y).toBeLessThan(closePose.leftShoulder.y);
    expect(closePose.bodyScale).toBeCloseTo(1.0, 1);

    const farPose = extractBodyPoseLandmarks(
      makePose({
        [POSE_IDX.LEFT_SHOULDER]: { x: 0.56, y: 0.35, z: 0, visibility: 0.95 },
        [POSE_IDX.RIGHT_SHOULDER]: { x: 0.44, y: 0.35, z: 0, visibility: 0.95 },
      })
    )!;
    expect(farPose.bodyScale!).toBeLessThan(closePose.bodyScale!);
  });

  it("smooths small stationary jitter via PoseOneEuroFilterBank", () => {
    const bank = new PoseOneEuroFilterBank();
    const p1 = extractBodyPoseLandmarks(makePose())!;
    const pJitter = extractBodyPoseLandmarks(
      makePose({
        [POSE_IDX.LEFT_SHOULDER]: { x: 0.64, y: 0.28, z: 0, visibility: 0.98 },
      })
    )!;

    bank.filterPose(p1, 1000);
    const filtered = bank.filterPose(pJitter, 1033);
    expect(filtered.leftShoulder.x).toBeGreaterThan(0.63);
    expect(filtered.leftShoulder.x).toBeLessThan(0.64);
  });
});

describe("Foreground Arm-Over-Clothing Occlusion", () => {
  const project = (pt: { x: number; y: number }) => ({ x: pt.x * 1000, y: pt.y * 1000 });

  it("does not trigger occlusion when arms rest at the sides", () => {
    const pose = extractBodyPoseLandmarks(makePose())!;
    const occ = computeForegroundArmOcclusion(pose, project);
    expect(occ.leftArmInFront).toBe(false);
    expect(occ.rightArmInFront).toBe(false);
    expect(occ.capsules.length).toBe(0);
  });

  it("generates foreground forearm occlusion capsule when arm crosses in front of chest", () => {
    const pose = extractBodyPoseLandmarks(
      makePose({
        [POSE_IDX.LEFT_ELBOW]: { x: 0.56, y: 0.46, z: -0.14, visibility: 0.95 },
        [POSE_IDX.LEFT_WRIST]: { x: 0.44, y: 0.42, z: -0.18, visibility: 0.95 },
      })
    )!;
    const occ = computeForegroundArmOcclusion(pose, project);
    expect(occ.leftArmInFront).toBe(true);
    expect(occ.capsules.length).toBeGreaterThan(0);
  });
});

