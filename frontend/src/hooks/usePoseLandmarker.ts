import { useEffect, useRef, useState } from "react";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { BodyPoseLandmarks } from "../types";
import { extractBodyPoseLandmarks } from "../utils/garmentGeometry";
import { PoseOneEuroFilterBank } from "../utils/oneEuroFilter";

export type PoseModelStatus = "idle" | "loading" | "ready" | "error";

export interface UsePoseLandmarkerResult {
  modelStatus: PoseModelStatus;
  modelError: string | null;
  poseRef: React.MutableRefObject<BodyPoseLandmarks | null>;
  lastDetectedAtRef: React.MutableRefObject<number>;
  telemetry: {
    bodyDetected: boolean;
    fps: number;
    latencyMs: number;
    confidence: number;
    orientationDeg: number;
    bodyScale: number;
  };
}

// Local same-origin assets bundled in frontend/public/mediapipe/ for zero CDN/CORS failures on phone Wi-Fi
const LOCAL_WASM_ROOT = "/mediapipe/wasm";
const LOCAL_MODEL_URL = "/mediapipe/pose_landmarker_lite.task";
const CDN_WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const CDN_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export function usePoseLandmarker(
  videoRef: React.RefObject<HTMLVideoElement>,
  cameraActive: boolean
): UsePoseLandmarkerResult {
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const poseRef = useRef<BodyPoseLandmarks | null>(null);
  const lastDetectedAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimestampMsRef = useRef<number>(0);
  const lastRunMsRef = useRef<number>(0);
  const filterBankRef = useRef<PoseOneEuroFilterBank>(new PoseOneEuroFilterBank());

  const [modelStatus, setModelStatus] = useState<PoseModelStatus>("idle");
  const [modelError, setModelError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState({
    bodyDetected: false,
    fps: 0,
    latencyMs: 0,
    confidence: 0,
    orientationDeg: 0,
    bodyScale: 1,
  });

  // Load MediaPipe Pose Landmarker lazily once camera becomes active
  useEffect(() => {
    if (!cameraActive || landmarkerRef.current) return;

    let cancelled = false;
    setModelStatus("loading");
    setModelError(null);

    async function createLandmarker(wasmRoot: string, modelUrl: string, delegate: "GPU" | "CPU") {
      const vision = await FilesetResolver.forVisionTasks(wasmRoot);
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: modelUrl,
          delegate,
        },
        runningMode: "VIDEO",
        numPoses: 1,
        outputSegmentationMasks: false,
        minPoseDetectionConfidence: 0.25,
        minPosePresenceConfidence: 0.25,
        minTrackingConfidence: 0.25,
      });
    }

    function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
      return Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          window.setTimeout(() => reject(new Error("Pose model initialization timed out")), ms)
        ),
      ]);
    }

    async function initModel() {
      const preferredDelegates: Array<"CPU" | "GPU"> = isMobileBrowser()
        ? ["CPU", "GPU"]
        : ["GPU", "CPU"];

      const sources = [
        { wasm: LOCAL_WASM_ROOT, model: LOCAL_MODEL_URL },
        { wasm: CDN_WASM_ROOT, model: CDN_MODEL_URL },
      ];

      let lastErr: unknown = null;
      for (const src of sources) {
        for (const delegate of preferredDelegates) {
          try {
            const landmarker = await withTimeout(createLandmarker(src.wasm, src.model, delegate), 12000);
            if (cancelled) {
              landmarker.close();
              return;
            }
            landmarkerRef.current = landmarker;
            setModelStatus("ready");
            return;
          } catch (err) {
            lastErr = err;
          }
        }
      }

      if (!cancelled) {
        setModelError(
          lastErr instanceof Error
            ? `Pose model failed to load: ${lastErr.message}`
            : "Failed to initialize MediaPipe Pose Landmarker."
        );
        setModelStatus("error");
      }
    }

    initModel();
    return () => {
      cancelled = true;
    };
  }, [cameraActive]);

  // Continuous real-time pose tracking loop (time-throttled, NOT gated on video.currentTime
  // because iOS Safari MediaStream video.currentTime can stall and freeze tracking!)
  useEffect(() => {
    if (!cameraActive || modelStatus !== "ready") {
      poseRef.current = null;
      lastDetectedAtRef.current = 0;
      filterBankRef.current.reset();
      setTelemetry({
        bodyDetected: false,
        fps: 0,
        latencyMs: 0,
        confidence: 0,
        orientationDeg: 0,
        bodyScale: 1,
      });
      return;
    }

    let frameCounter = 0;
    let latencySum = 0;
    let lastTelemetryTs = performance.now();
    // ~24-30 FPS detection cadence is smooth and prevents overheating/lag on iPhone
    const minIntervalMs = isMobileBrowser() ? 36 : 26;

    const detectFrame = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      const now = performance.now();

      if (
        video &&
        landmarker &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        now - lastRunMsRef.current >= minIntervalMs
      ) {
        lastRunMsRef.current = now;
        const tsMs = Math.max(lastTimestampMsRef.current + 1, Math.round(now));
        lastTimestampMsRef.current = tsMs;

        try {
          const t0 = performance.now();
          const result = landmarker.detectForVideo(video, tsMs);
          latencySum += performance.now() - t0;

          if (result.landmarks && result.landmarks.length > 0) {
            const extracted = extractBodyPoseLandmarks(result.landmarks[0]);
            if (extracted) {
              poseRef.current = filterBankRef.current.filterPose(extracted, now);
              lastDetectedAtRef.current = now;
            }
          }
          frameCounter += 1;
        } catch (err) {
          if (err instanceof Error) {
            setModelError(err.message);
          }
        }
      }

      if (poseRef.current && now - lastDetectedAtRef.current > 700) {
        poseRef.current = null;
        filterBankRef.current.reset();
      }

      if (now - lastTelemetryTs >= 450) {
        const elapsed = Math.max(1, now - lastTelemetryTs);
        const fps = Math.round((frameCounter * 1000) / elapsed);
        const avgLatency = frameCounter > 0 ? Math.round(latencySum / frameCounter) : 0;
        const current = poseRef.current;
        setTelemetry({
          bodyDetected: Boolean(current),
          fps,
          latencyMs: avgLatency,
          confidence: current?.confidence ?? 0,
          orientationDeg: current?.bodyOrientationDeg ?? 0,
          bodyScale: current?.bodyScale ?? 1,
        });
        frameCounter = 0;
        latencySum = 0;
        lastTelemetryTs = now;
      }

      rafRef.current = requestAnimationFrame(detectFrame);
    };

    rafRef.current = requestAnimationFrame(detectFrame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [cameraActive, modelStatus, videoRef]);

  useEffect(() => {
    return () => {
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, []);

  return { modelStatus, modelError, poseRef, lastDetectedAtRef, telemetry };
}
