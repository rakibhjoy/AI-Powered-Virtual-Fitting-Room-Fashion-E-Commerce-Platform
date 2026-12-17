import { BodyPoseLandmarks } from "../types";
import { Point2D } from "./garmentGeometry";

export interface LimbCapsule {
  p1: Point2D;
  p2: Point2D;
  radius: number;
}

export interface ForegroundOcclusionRegions {
  leftArmInFront: boolean;
  rightArmInFront: boolean;
  capsules: LimbCapsule[];
}

function pointToSegmentDistance(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-4) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Determines whether the user's left or right arm/forearm/hand is positioned IN FRONT of
 * the torso using MediaPipe's 3D depth (z) and 2D torso overlap, and builds anatomical
 * screen-space occlusion capsules so real arms visually appear IN FRONT of the garment.
 */
export function computeForegroundArmOcclusion(
  pose: BodyPoseLandmarks,
  project: (pt: { x: number; y: number }) => Point2D
): ForegroundOcclusionRegions {
  const ls = project(pose.leftShoulder);
  const rs = project(pose.rightShoulder);
  const lh = project(pose.leftHip);
  const rh = project(pose.rightHip);
  const le = project(pose.leftElbow);
  const re = project(pose.rightElbow);
  const lw = project(pose.leftWrist);
  const rw = project(pose.rightWrist);

  const shoulderPx = Math.max(44, Math.hypot(ls.x - rs.x, ls.y - rs.y));
  const torsoCenter: Point2D = {
    x: (ls.x + rs.x + lh.x + rh.x) / 4,
    y: (ls.y + rs.y + lh.y + rh.y) / 4,
  };
  const torsoRadius = shoulderPx * 0.72;

  // MediaPipe z: more negative = closer to camera
  const torsoZ = ((pose.leftShoulder.z ?? 0) + (pose.rightShoulder.z ?? 0)) / 2;

  const capsules: LimbCapsule[] = [];

  const checkArm = (
    shoulder: Point2D,
    elbow: Point2D,
    wrist: Point2D,
    elbowZ: number,
    wristZ: number,
    elbowVis: number,
    wristVis: number
  ): boolean => {
    if (elbowVis < 0.35 && wristVis < 0.35) return false;

    const forearmNearTorso = pointToSegmentDistance(torsoCenter, elbow, wrist) < torsoRadius;
    const wristCloser = wristZ < torsoZ - 0.04;
    const elbowCloser = elbowZ < torsoZ - 0.04;

    // Trigger foreground occlusion when forearm crosses torso OR is noticeably closer to camera
    if (forearmNearTorso && (wristCloser || elbowCloser || wristVis > 0.55)) {
      // Extend slightly past wrist to include the hand/palm
      const dx = wrist.x - elbow.x;
      const dy = wrist.y - elbow.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const handTip: Point2D = {
        x: wrist.x + (dx / len) * shoulderPx * 0.24,
        y: wrist.y + (dy / len) * shoulderPx * 0.24,
      };

      const forearmRadius = Math.max(14, shoulderPx * 0.145);
      capsules.push({ p1: elbow, p2: handTip, radius: forearmRadius });

      // Include upper arm if elbow is also crossing in front of torso
      if (elbowCloser && pointToSegmentDistance(torsoCenter, shoulder, elbow) < torsoRadius * 0.9) {
        capsules.push({ p1: shoulder, p2: elbow, radius: Math.max(16, shoulderPx * 0.165) });
      }
      return true;
    }
    return false;
  };

  const leftArmInFront = checkArm(
    ls,
    le,
    lw,
    pose.leftElbow.z ?? 0,
    pose.leftWrist.z ?? 0,
    pose.leftElbow.visibility ?? 0,
    pose.leftWrist.visibility ?? 0
  );

  const rightArmInFront = checkArm(
    rs,
    re,
    rw,
    pose.rightElbow.z ?? 0,
    pose.rightWrist.z ?? 0,
    pose.rightElbow.visibility ?? 0,
    pose.rightWrist.visibility ?? 0
  );

  return { leftArmInFront, rightArmInFront, capsules };
}

/**
 * Erases soft-feathered foreground arm capsules from the garment layer so the underlying
 * live camera video of the user's real arm/hand shines cleanly IN FRONT of the virtual garment.
 */
export function applyForegroundArmCutout(
  ctx: CanvasRenderingContext2D,
  capsules: LimbCapsule[]
): void {
  if (!capsules.length) return;

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Two-pass feathered erase: soft outer halo + solid inner core for natural anti-aliased edges
  for (const cap of capsules) {
    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = cap.radius * 2.35;
    ctx.beginPath();
    ctx.moveTo(cap.p1.x, cap.p1.y);
    ctx.lineTo(cap.p2.x, cap.p2.y);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 0, 0, 1)";
    ctx.lineWidth = cap.radius * 1.85;
    ctx.beginPath();
    ctx.moveTo(cap.p1.x, cap.p1.y);
    ctx.lineTo(cap.p2.x, cap.p2.y);
    ctx.stroke();
  }
  ctx.restore();
}

