import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "requesting" | "active" | "error";
export type FacingMode = "user" | "environment";

export interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement>;
  status: CameraStatus;
  error: string | null;
  facingMode: FacingMode;
  canSwitchCamera: boolean;
  startCamera: (overrideFacing?: FacingMode) => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
}

function mapCameraError(err: unknown): string {
  if (err instanceof DOMException) {
    switch (err.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Camera permission was denied. Please allow camera access in your browser settings and try again.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "No camera device was found on this device. Connect a webcam or try on a mobile phone.";
      case "NotReadableError":
      case "TrackStartError":
        return "Your camera is currently in use by another application. Close other apps using the camera and retry.";
      case "OverconstrainedError":
        return "The requested camera facing mode is not supported on this device.";
      default:
        return `Camera error: ${err.message || err.name}`;
    }
  }
  return err instanceof Error ? err.message : "Unable to access camera.";
}

export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [canSwitchCamera, setCanSwitchCamera] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus("idle");
  }, []);

  const startCamera = useCallback(
    async (overrideFacing?: FacingMode) => {
      const targetFacing = overrideFacing ?? facingMode;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Your browser does not support live camera access (MediaDevices API unavailable).");
        setStatus("error");
        return;
      }

      // Clean up any existing stream before opening a new one
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      setStatus("requesting");
      setError(null);

      try {
        // Request native wide-angle sensor FOV (no forced 16:9 digital zoom crop on iPhone front camera)
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.setAttribute("playsinline", "true");
          videoRef.current.muted = true;
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setFacingMode(targetFacing);
        setStatus("active");

        // Check whether multiple video input devices exist (front/rear switching)
        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === "videoinput");
          setCanSwitchCamera(videoInputs.length > 1);
        }
      } catch (err) {
        setError(mapCameraError(err));
        setStatus("error");
      }
    },
    [facingMode]
  );

  const switchCamera = useCallback(async () => {
    const nextFacing: FacingMode = facingMode === "user" ? "environment" : "user";
    await startCamera(nextFacing);
  }, [facingMode, startCamera]);

  // Always release camera hardware on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return {
    videoRef,
    status,
    error,
    facingMode,
    canSwitchCamera,
    startCamera,
    stopCamera,
    switchCamera,
  };
}

