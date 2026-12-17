import React, { useState } from "react";
import { AlertCircle, Cpu, ShieldAlert, Sparkles, X } from "lucide-react";
import { runAiVirtualTryOn } from "../../api/services";
import { AiTryOnResponse, BodyPoseLandmarks, Product } from "../../types";

interface AiTryOnPanelProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  poseRef: React.MutableRefObject<BodyPoseLandmarks | null>;
  selectedProduct: Product | null;
  cameraActive: boolean;
}

export const AiTryOnPanel: React.FC<AiTryOnPanelProps> = ({
  videoRef,
  poseRef,
  selectedProduct,
  cameraActive,
}) => {
  const [consentChecked, setConsentChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiTryOnResponse | null>(null);

  const handleRunAiTryOn = async () => {
    const video = videoRef.current;
    if (!video || !cameraActive || !selectedProduct) return;

    setLoading(true);
    setError(null);

    try {
      // Capture current live video frame into a temporary JPEG blob (never persisted)
      const capCanvas = document.createElement("canvas");
      capCanvas.width = video.videoWidth || 640;
      capCanvas.height = video.videoHeight || 480;
      const ctx = capCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");
      ctx.drawImage(video, 0, 0, capCanvas.width, capCanvas.height);

      const personBlob = await new Promise<Blob>((resolve, reject) =>
        capCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Frame capture failed"))), "image/jpeg", 0.9)
      );

      const garmentUrl =
        selectedProduct.garment_asset?.resolved_transparent_image ||
        selectedProduct.garment_asset?.resolved_front_image ||
        "/garments/heather-grey-heavyweight-tee.png";
      const garmentRes = await fetch(garmentUrl);
      const garmentBlob = await garmentRes.blob();

      const pose = poseRef.current;
      const landmarksPayload = pose
        ? {
            left_shoulder: { x: pose.leftShoulder.x, y: pose.leftShoulder.y },
            right_shoulder: { x: pose.rightShoulder.x, y: pose.rightShoulder.y },
            left_hip: { x: pose.leftHip.x, y: pose.leftHip.y },
            right_hip: { x: pose.rightHip.x, y: pose.rightHip.y },
          }
        : undefined;

      const response = await runAiVirtualTryOn({
        personBlob,
        garmentBlob,
        garmentCategory: selectedProduct.garment_asset?.garment_category || "tshirts",
        landmarks: landmarksPayload,
      });

      setResult(response);
    } catch {
      setError(
        "AI service request failed. Ensure the FastAPI AI service is running on port 8001 (POST /ai/tryon/)."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 text-white">
      <div className="flex items-center gap-2">
        <Cpu className="h-4 w-4 text-emerald-400" />
        <h3 className="text-xs font-semibold uppercase tracking-wider">FastAPI AI Try-On Engine</h3>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-neutral-300">
        Separates server-side AI inference from the real-time browser overlay. Captures a single live frame on
        demand and processes it via <code className="rounded bg-white/10 px-1">/ai/tryon/</code>.
      </p>

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11px] text-neutral-300">
        <input
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-0.5 rounded border-white/30"
        />
        <span>
          I consent to send a single snapshot to the AI Try-On service for processing (not stored).
        </span>
      </label>

      <button
        type="button"
        disabled={!cameraActive || !selectedProduct || !consentChecked || loading}
        onClick={handleRunAiTryOn}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white py-2 text-xs font-semibold uppercase tracking-widest text-obsidian transition hover:bg-neutral-200 disabled:opacity-40"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {loading ? "Running Inference..." : "Capture & Run AI Try-On"}
      </button>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-500/15 p-2.5 text-[11px] text-red-200">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-3 rounded-lg border border-white/15 bg-black/50 p-2.5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-300">
            <span>
              {result.is_generative_ai ? "Generative AI VTON" : "CV Warp Prototype"} · {result.processing_ms}ms
            </span>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-neutral-400 hover:text-white"
              aria-label="Close AI result"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <img
            src={result.result_image_base64}
            alt="AI Virtual Try-On Result"
            className="mt-2 max-h-60 w-full rounded object-contain"
          />
          <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-snug text-amber-200/90">
            <ShieldAlert className="mt-0.5 h-3 w-3 flex-shrink-0" />
            <span>{result.disclaimer}</span>
          </p>
        </div>
      )}
    </div>
  );
};

