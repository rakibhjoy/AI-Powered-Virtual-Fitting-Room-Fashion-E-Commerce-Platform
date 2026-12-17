import { BodyPoseLandmarks, LandmarkPoint } from "../types";

/**
 * One-Euro Filter (Casiez et al., CHI 2012) — industry-standard AR/VR low-pass filter.
 * Provides rock-steady stability when the user stands still (low cutoff) and near-zero
 * latency when the user moves quickly (velocity-scaled adaptive cutoff).
 */
export class OneEuroFilter {
  private minCutoff: number;
  private beta: number;
  private dCutoff: number;
  private xPrev: number | null = null;
  private dxPrev = 0;
  private tPrev: number | null = null;

  constructor(minCutoff = 1.4, beta = 0.045, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  private alpha(cutoff: number, dt: number): number {
    const tau = 1.0 / (2.0 * Math.PI * cutoff);
    return 1.0 / (1.0 + tau / Math.max(dt, 1e-4));
  }

  filter(x: number, timestampSec: number): number {
    if (this.xPrev === null || this.tPrev === null) {
      this.xPrev = x;
      this.tPrev = timestampSec;
      this.dxPrev = 0;
      return x;
    }

    const dt = Math.max(0.004, Math.min(0.2, timestampSec - this.tPrev));
    const dx = (x - this.xPrev) / dt;
    const aD = this.alpha(this.dCutoff, dt);
    const dxHat = aD * dx + (1 - aD) * this.dxPrev;

    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const a = this.alpha(cutoff, dt);
    const xHat = a * x + (1 - a) * this.xPrev;

    this.xPrev = xHat;
    this.dxPrev = dxHat;
    this.tPrev = timestampSec;
    return xHat;
  }

  reset(): void {
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }
}

class Point3DFilter {
  private fx: OneEuroFilter;
  private fy: OneEuroFilter;
  private fz: OneEuroFilter;

  constructor(minCutoff = 1.4, beta = 0.045) {
    this.fx = new OneEuroFilter(minCutoff, beta);
    this.fy = new OneEuroFilter(minCutoff, beta);
    this.fz = new OneEuroFilter(minCutoff, beta * 0.5);
  }

  filter(pt: LandmarkPoint, tSec: number): LandmarkPoint {
    return {
      x: this.fx.filter(pt.x, tSec),
      y: this.fy.filter(pt.y, tSec),
      z: this.fz.filter(pt.z ?? 0, tSec),
      visibility: pt.visibility,
    };
  }

  reset(): void {
    this.fx.reset();
    this.fy.reset();
    this.fz.reset();
  }
}

/**
 * Filter bank that smooths all tracked body landmarks using velocity-adaptive One-Euro filtering.
 */
export class PoseOneEuroFilterBank {
  private nose = new Point3DFilter(1.6, 0.05);
  private neck = new Point3DFilter(1.4, 0.045);
  private leftShoulder = new Point3DFilter(1.35, 0.05);
  private rightShoulder = new Point3DFilter(1.35, 0.05);
  private leftElbow = new Point3DFilter(1.8, 0.07);
  private rightElbow = new Point3DFilter(1.8, 0.07);
  private leftWrist = new Point3DFilter(2.2, 0.09);
  private rightWrist = new Point3DFilter(2.2, 0.09);
  private leftHip = new Point3DFilter(1.2, 0.04);
  private rightHip = new Point3DFilter(1.2, 0.04);
  private angle = new OneEuroFilter(1.5, 0.04);
  private yaw = new OneEuroFilter(1.2, 0.03);

  filterPose(raw: BodyPoseLandmarks, timestampMs: number): BodyPoseLandmarks {
    const t = timestampMs / 1000;
    const ls = this.leftShoulder.filter(raw.leftShoulder, t);
    const rs = this.rightShoulder.filter(raw.rightShoulder, t);
    const lh = this.leftHip.filter(raw.leftHip, t);
    const rh = this.rightHip.filter(raw.rightHip, t);
    const le = this.leftElbow.filter(raw.leftElbow, t);
    const re = this.rightElbow.filter(raw.rightElbow, t);
    const lw = this.leftWrist.filter(raw.leftWrist, t);
    const rw = this.rightWrist.filter(raw.rightWrist, t);
    const nose = raw.nose ? this.nose.filter(raw.nose, t) : undefined;
    const neck = raw.neck ? this.neck.filter(raw.neck, t) : undefined;

    const shoulderMidX = (ls.x + rs.x) / 2;
    const shoulderMidY = (ls.y + rs.y) / 2;
    const hipMidX = (lh.x + rh.x) / 2;
    const hipMidY = (lh.y + rh.y) / 2;

    const shoulderWidthNorm = Math.hypot(ls.x - rs.x, ls.y - rs.y);
    const torsoHeightNorm = Math.max(
      shoulderWidthNorm * 1.15,
      Math.hypot(hipMidX - shoulderMidX, hipMidY - shoulderMidY)
    );

    return {
      ...raw,
      nose,
      neck,
      leftShoulder: ls,
      rightShoulder: rs,
      leftElbow: le,
      rightElbow: re,
      leftWrist: lw,
      rightWrist: rw,
      leftHip: lh,
      rightHip: rh,
      bodyCenter: {
        x: (shoulderMidX + hipMidX) / 2,
        y: (shoulderMidY + hipMidY) / 2,
      },
      shoulderWidthNorm,
      torsoHeightNorm,
      shoulderAngleRad: this.angle.filter(raw.shoulderAngleRad, t),
      bodyOrientationDeg: Math.round(this.yaw.filter(raw.bodyOrientationDeg, t)),
    };
  }

  reset(): void {
    this.nose.reset();
    this.neck.reset();
    this.leftShoulder.reset();
    this.rightShoulder.reset();
    this.leftElbow.reset();
    this.rightElbow.reset();
    this.leftWrist.reset();
    this.rightWrist.reset();
    this.leftHip.reset();
    this.rightHip.reset();
    this.angle.reset();
    this.yaw.reset();
  }
}

