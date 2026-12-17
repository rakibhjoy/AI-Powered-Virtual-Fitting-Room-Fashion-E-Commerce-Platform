import React, { useEffect, useRef } from "react";
import { BodyPoseLandmarks, Product } from "../../types";
import { applyForegroundArmCutout, computeForegroundArmOcclusion } from "../../utils/armOcclusion";
import {
  computeGarmentTransform,
  computeObjectCoverRect,
  FitAdjustments,
  projectLandmarkToScreen,
  VideoFitMode,
} from "../../utils/garmentGeometry";

interface GarmentCanvasOverlayProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  poseRef: React.MutableRefObject<BodyPoseLandmarks | null>;
  selectedProduct: Product | null;
  mirrored: boolean;
  showSkeleton: boolean;
  adjustments: FitAdjustments;
  fitMode?: VideoFitMode;
  scanning?: boolean;
  active: boolean;
}

/**
 * High-speed hardware-accelerated 60 FPS Canvas garment overlay.
 *
 * Uses exact `object-contain` / `object-cover` screen projection (immune to iOS Safari
 * `<canvas>` aspect-ratio bugs), locks the garment collar/shoulder seam directly onto
 * the user's tracked shoulders, follows body tilt & movement smoothly, and preserves
 * the user's face/chin cleanly above the neckline.
 */
export const GarmentCanvasOverlay: React.FC<GarmentCanvasOverlayProps> = ({
  videoRef,
  poseRef,
  selectedProduct,
  mirrored,
  showSkeleton,
  adjustments,
  fitMode = "contain",
  scanning = false,
  active,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const currentImgRef = useRef<HTMLImageElement | null>(null);

  const productRef = useRef<Product | null>(selectedProduct);
  const mirroredRef = useRef<boolean>(mirrored);
  const showSkeletonRef = useRef<boolean>(showSkeleton);
  const adjustmentsRef = useRef<FitAdjustments>(adjustments);
  const fitModeRef = useRef<VideoFitMode>(fitMode);
  const scanningRef = useRef<boolean>(scanning);

  productRef.current = selectedProduct;
  mirroredRef.current = mirrored;
  showSkeletonRef.current = showSkeleton;
  adjustmentsRef.current = adjustments;
  fitModeRef.current = fitMode;
  scanningRef.current = scanning;

  useEffect(() => {
    const src =
      selectedProduct?.garment_asset?.resolved_transparent_image ||
      selectedProduct?.garment_asset?.resolved_front_image;
    if (!src) {
      currentImgRef.current = null;
      return;
    }

    const cached = imageCacheRef.current.get(src);
    if (cached && cached.complete) {
      currentImgRef.current = cached;
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageCacheRef.current.set(src, img);
      currentImgRef.current = img;
    };
    img.src = src;
  }, [selectedProduct]);

  useEffect(() => {
    if (!active) return;

    if (!layerCanvasRef.current) {
      layerCanvasRef.current = document.createElement("canvas");
    }

    let rafId = 0;

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (canvas && video && video.videoWidth > 0 && video.videoHeight > 0) {
        const displayW = canvas.clientWidth || video.clientWidth;
        const displayH = canvas.clientHeight || video.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        if (displayW > 0 && displayH > 0) {
          const targetW = Math.round(displayW * dpr);
          const targetH = Math.round(displayH * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, displayW, displayH);

            const pose = poseRef.current;
            const img = currentImgRef.current;
            const isMirrored = mirroredRef.current;
            const adj = adjustmentsRef.current;
            const prod = productRef.current;

            const viewport = computeObjectCoverRect(
              video.videoWidth,
              video.videoHeight,
              displayW,
              displayH,
              fitModeRef.current
            );
            const project = (pt: { x: number; y: number }) =>
              projectLandmarkToScreen(pt.x, pt.y, viewport, isMirrored);

            if (pose && scanningRef.current) {
              // Animated biometric body-measurement scan visual over live tracked torso
              const ls = project(pose.leftShoulder);
              const rs = project(pose.rightShoulder);
              const lh = project(pose.leftHip);
              const rh = project(pose.rightHip);

              const minX = Math.min(ls.x, rs.x, lh.x, rh.x) - 24;
              const maxX = Math.max(ls.x, rs.x, lh.x, rh.x) + 24;
              const minY = Math.min(ls.y, rs.y) - 24;
              const maxY = Math.max(lh.y, rh.y) + 24;
              const scanProgress = (Math.sin(performance.now() * 0.006) + 1) / 2;
              const scanY = minY + (maxY - minY) * scanProgress;

              ctx.save();
              ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 4]);
              ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
              ctx.setLineDash([]);

              // Sweeping laser scan beam
              const beam = ctx.createLinearGradient(minX, scanY - 14, minX, scanY + 14);
              beam.addColorStop(0, "rgba(52, 211, 153, 0)");
              beam.addColorStop(0.5, "rgba(52, 211, 153, 0.75)");
              beam.addColorStop(1, "rgba(52, 211, 153, 0)");
              ctx.fillStyle = beam;
              ctx.fillRect(minX, scanY - 14, maxX - minX, 28);

              // Shoulder & hip measurement callout lines
              ctx.strokeStyle = "#34D399";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(ls.x, ls.y);
              ctx.lineTo(rs.x, rs.y);
              ctx.moveTo(lh.x, lh.y);
              ctx.lineTo(rh.x, rh.y);
              ctx.stroke();

              [ls, rs, lh, rh].forEach((pt) => {
                ctx.fillStyle = "#34D399";
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
                ctx.fill();
              });
              ctx.restore();
            } else if (pose && img && img.complete && img.naturalWidth > 0) {
              const layer = layerCanvasRef.current!;
              if (layer.width !== targetW || layer.height !== targetH) {
                layer.width = targetW;
                layer.height = targetH;
              }
              const lctx = layer.getContext("2d")!;
              lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              lctx.clearRect(0, 0, displayW, displayH);

              const imgAspect = img.naturalWidth / img.naturalHeight;
              const transform = computeGarmentTransform(
                pose,
                displayW,
                displayH,
                prod?.garment_asset?.asset_metadata,
                isMirrored,
                adj,
                video.videoWidth,
                video.videoHeight,
                imgAspect,
                fitModeRef.current
              );

              // Subtle perspective foreshortening when user turns sideways
              const yawRad = (Math.max(-35, Math.min(35, pose.bodyOrientationDeg)) * Math.PI) / 180;
              const yawScaleX = Math.max(0.76, Math.cos(yawRad * 0.75));
              const drawW = transform.width * yawScaleX;
              const drawH = transform.height;

              // 1. Draw solid opaque garment with soft contact shadow so it cleanly covers existing clothes
              lctx.save();
              lctx.shadowColor = "rgba(0, 0, 0, 0.28)";
              lctx.shadowBlur = 10;
              lctx.shadowOffsetY = 4;
              lctx.translate(transform.centerX, transform.centerY);
              lctx.rotate(transform.rotationRad);
              lctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
              lctx.restore();

              // 2. Soft cylindrical body shading so garment feels wrapped, not flat
              lctx.save();
              lctx.globalCompositeOperation = "source-atop";
              const shadeGrad = lctx.createLinearGradient(
                transform.centerX - drawW / 2,
                transform.centerY,
                transform.centerX + drawW / 2,
                transform.centerY
              );
              shadeGrad.addColorStop(0, "rgba(0, 0, 0, 0.16)");
              shadeGrad.addColorStop(0.25, "rgba(255, 255, 255, 0.03)");
              shadeGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.06)");
              shadeGrad.addColorStop(0.75, "rgba(255, 255, 255, 0.02)");
              shadeGrad.addColorStop(1, "rgba(0, 0, 0, 0.18)");
              lctx.fillStyle = shadeGrad;
              lctx.fillRect(0, 0, displayW, displayH);
              lctx.restore();

              // 3. Preserve user's face, chin & neck cleanly above the collar
              const anchor = prod?.garment_asset?.asset_metadata?.anchor || "torso";
              if (anchor !== "lower") {
                const ls = project(pose.leftShoulder);
                const rs = project(pose.rightShoulder);
                const shoulderMidX = (ls.x + rs.x) / 2;
                const shoulderMidY = (ls.y + rs.y) / 2;
                const shoulderPx = Math.max(44, Math.hypot(ls.x - rs.x, ls.y - rs.y));
                const neckPt = pose.neck ? project(pose.neck) : null;
                const neckX = neckPt ? neckPt.x : shoulderMidX;
                const neckY = neckPt ? neckPt.y : shoulderMidY - shoulderPx * 0.2;
                const neckRadius = shoulderPx * 0.34;

                lctx.save();
                lctx.globalCompositeOperation = "destination-out";
                const neckGrad = lctx.createRadialGradient(
                  neckX,
                  neckY - neckRadius * 0.35,
                  neckRadius * 0.25,
                  neckX,
                  neckY - neckRadius * 0.2,
                  neckRadius * 1.15
                );
                neckGrad.addColorStop(0, "rgba(0,0,0,1)");
                neckGrad.addColorStop(0.75, "rgba(0,0,0,0.92)");
                neckGrad.addColorStop(1, "rgba(0,0,0,0)");
                lctx.fillStyle = neckGrad;
                lctx.beginPath();
                lctx.ellipse(
                  neckX,
                  neckY - neckRadius * 0.25,
                  neckRadius * 0.92,
                  neckRadius * 1.15,
                  transform.rotationRad,
                  0,
                  Math.PI * 2
                );
                lctx.fill();
                lctx.restore();
              }

              // 4. Real-time Foreground Arm-Over-Clothing Occlusion:
              // When the user's forearm/hand moves in front of their chest, cut out the
              // feathered limb capsule so their real arm appears cleanly IN FRONT of the garment!
              const occlusion = computeForegroundArmOcclusion(pose, project);
              if (occlusion.capsules.length > 0) {
                applyForegroundArmCutout(lctx, occlusion.capsules);
              }

              // 5. Composite onto main canvas clipped neatly to the active video frame
              ctx.save();
              ctx.beginPath();
              ctx.rect(viewport.offsetX, viewport.offsetY, viewport.renderW, viewport.renderH);
              ctx.clip();
              ctx.globalAlpha = adj.opacity;
              ctx.drawImage(layer, 0, 0, displayW, displayH);
              ctx.restore();
            }

            // Optional Pose Skeleton Debug Overlay
            if (showSkeletonRef.current && pose) {
              const joints = [
                pose.leftShoulder,
                pose.rightShoulder,
                pose.leftElbow,
                pose.rightElbow,
                pose.leftWrist,
                pose.rightWrist,
                pose.leftHip,
                pose.rightHip,
              ].map(project);

              const connections = [
                [pose.leftShoulder, pose.rightShoulder],
                [pose.leftShoulder, pose.leftElbow],
                [pose.leftElbow, pose.leftWrist],
                [pose.rightShoulder, pose.rightElbow],
                [pose.rightElbow, pose.rightWrist],
                [pose.leftShoulder, pose.leftHip],
                [pose.rightShoulder, pose.rightHip],
                [pose.leftHip, pose.rightHip],
              ];

              ctx.save();
              ctx.strokeStyle = "rgba(52, 211, 153, 0.9)";
              ctx.lineWidth = 2.5;
              connections.forEach(([a, b]) => {
                const pa = project(a);
                const pb = project(b);
                ctx.beginPath();
                ctx.moveTo(pa.x, pa.y);
                ctx.lineTo(pb.x, pb.y);
                ctx.stroke();
              });

              ctx.fillStyle = "#34D399";
              joints.forEach((pt) => {
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
                ctx.fill();
              });

              const centerPt = project(pose.bodyCenter);
              ctx.fillStyle = "#FBBF24";
              ctx.beginPath();
              ctx.arc(centerPt.x, centerPt.y, 6, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [active, videoRef, poseRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-label="2D Pose-Aligned Garment Overlay"
    />
  );
};
