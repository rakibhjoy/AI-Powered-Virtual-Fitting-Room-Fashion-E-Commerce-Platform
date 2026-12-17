import React, { useState } from "react";
import { Camera, CheckCircle2, RotateCcw, ShieldAlert, SlidersHorizontal, Sparkles } from "lucide-react";
import { AiTryOnResponse, Product } from "../../types";

interface BeforeAfterMirrorProps {
  originalImageUrl: string;
  tryOnResult: AiTryOnResponse | null;
  selectedProduct: Product | null;
  loading: boolean;
  error: string | null;
  onRetake: () => void;
  onRetry: () => void;
}

/**
 * Dressing-Room Mirror Comparison View:
 * Interactive draggable split-screen comparing "Original Appearance" vs "Virtual Try-On",
 * with honest provider disclosure, quality check metrics, and instant outfit switching support.
 */
export const BeforeAfterMirror: React.FC<BeforeAfterMirrorProps> = ({
  originalImageUrl,
  tryOnResult,
  selectedProduct,
  loading,
  error,
  onRetake,
  onRetry,
}) => {
  const [splitPercent, setSplitPercent] = useState(100); // 100 = full Try-On view; drag left to reveal Original

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#09090B] p-3 sm:p-5">
      {/* Top Mirror Action Bar */}
      <div className="z-20 mb-2 flex w-full max-w-xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            {tryOnResult?.is_generative_ai ? "AI Realistic Mirror" : "AI Mirror Preview"}
          </span>
          {tryOnResult?.cached && (
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
              Instant Cache
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
        >
          <Camera className="h-3.5 w-3.5" />
          Retake Look
        </button>
      </div>

      {/* Main Split-Screen Mirror Viewport */}
      <div className="relative flex min-h-0 w-full max-w-xl flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
        {/* Base Layer: Original Appearance */}
        <img
          src={originalImageUrl}
          alt="Original Appearance"
          className="h-full w-full object-contain"
        />

        {/* Top Clipped Layer: Virtual Try-On Result */}
        {tryOnResult && (
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          >
            <img
              src={tryOnResult.result_image_base64}
              alt={`Virtual Try-On — ${selectedProduct?.name || "Garment"}`}
              className="h-full w-full object-contain"
            />
          </div>
        )}

        {/* Vertical Split Divider Line */}
        {tryOnResult && splitPercent > 2 && splitPercent < 98 && (
          <div
            className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-white/90 shadow-lg"
            style={{ left: `${splitPercent}%` }}
          >
            <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-obsidian shadow-xl">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
          </div>
        )}

        {/* Corner Labels */}
        {tryOnResult && (
          <>
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
              Virtual Try-On
            </span>
            <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-neutral-300 backdrop-blur-sm">
              Original
            </span>
          </>
        )}

        {/* Loading Overlay while AI generates new garment on same customer */}
        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/25 border-t-white" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Generating {selectedProduct?.name || "Outfit"}...
            </p>
            <p className="mt-1 text-[11px] text-neutral-400">
              Preserving your identity &amp; body proportions
            </p>
          </div>
        )}

        {/* Error Overlay with Retry */}
        {error && !loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 p-6 text-center backdrop-blur-sm">
            <p className="text-sm font-medium text-red-300">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry Generation
            </button>
          </div>
        )}
      </div>

      {/* Comparison Slider + Quality Metrics Footer */}
      <div className="mt-2.5 w-full max-w-xl space-y-2">
        {tryOnResult && (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2">
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">Original</span>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              aria-label="Compare Original Appearance versus Virtual Try-On"
              className="flex-1 accent-white"
            />
            <span className="text-[10px] uppercase tracking-wider text-white">Try-On</span>
          </div>
        )}

        {tryOnResult && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-300">
            <div className="flex flex-wrap items-center gap-2">
              {tryOnResult.quality_check?.face_preservation_score !== undefined && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Identity: {Math.round(tryOnResult.quality_check.face_preservation_score * 100)}%
                </span>
              )}
              {tryOnResult.quality_check?.garment_color_fidelity !== undefined && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-neutral-200">
                  Garment Match: {Math.round(tryOnResult.quality_check.garment_color_fidelity * 100)}%
                </span>
              )}
              <span className="text-[10px] text-neutral-400">
                {tryOnResult.provider} · {tryOnResult.processing_ms}ms
              </span>
            </div>

            {!tryOnResult.is_generative_ai && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                <ShieldAlert className="h-3 w-3" />
                Set FASHN_API_KEY or REPLICATE_API_TOKEN for full AI fabric generation
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

