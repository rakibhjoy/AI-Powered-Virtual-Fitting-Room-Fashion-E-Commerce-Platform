import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Eye,
  Info,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import {
  analyzeCustomerBody,
  createTryOnSession,
  fetchProducts,
  runAiVirtualTryOn,
} from "../api/services";
import { AiTryOnPanel } from "../components/fitting-room/AiTryOnPanel";
import { BeforeAfterMirror } from "../components/fitting-room/BeforeAfterMirror";
import {
  CarouselFilterKey,
  GarmentCarousel,
} from "../components/fitting-room/GarmentCarousel";
import { GarmentCanvasOverlay } from "../components/fitting-room/GarmentCanvasOverlay";
import { ThreeGarmentOverlay } from "../components/fitting-room/ThreeGarmentOverlay";
import { useCart } from "../context/CartContext";
import { useCamera } from "../hooks/useCamera";
import { usePoseLandmarker } from "../hooks/usePoseLandmarker";
import { AiTryOnResponse, BodyProfileResponse, Product, RenderEngineMode } from "../types";
import { DEFAULT_FIT_ADJUSTMENTS, FitAdjustments, VideoFitMode } from "../utils/garmentGeometry";

export const VirtualFittingRoomPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { cart, addToCart, setDrawerOpen } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeFilter, setActiveFilter] = useState<CarouselFilterKey>("all");

  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("Default");
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [renderMode, setRenderMode] = useState<RenderEngineMode>("ai_service");
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [fitMode, setFitMode] = useState<VideoFitMode>("contain");
  const [adjustments, setAdjustments] = useState<FitAdjustments>(DEFAULT_FIT_ADJUSTMENTS);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  // Automatic Body Scan -> Auto-Wear Flow:
  // When camera starts and body is detected, scans & measures for 1.8s, then automatically wears cloth!
  const [scanStage, setScanStage] = useState<"idle" | "scanning" | "fitted">("idle");
  const [liveMeasureSummary, setLiveMeasureSummary] = useState<{
    shape: string;
    recommendedSize: string;
    shoulderToHip: number;
  } | null>(null);

  // Hybrid AI Mirror Session state (reusable body profile + per-garment cache + race guard)
  const requestSeqRef = React.useRef(0);
  const [capturedPersonBlob, setCapturedPersonBlob] = useState<Blob | null>(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [capturedLandmarks, setCapturedLandmarks] = useState<
    Record<string, { x: number; y: number; z?: number }> | undefined
  >(undefined);
  const [bodyProfile, setBodyProfile] = useState<BodyProfileResponse | null>(null);
  const [heightCmInput, setHeightCmInput] = useState<string>("");
  const [countdownSec, setCountdownSec] = useState<number | null>(null);

  const [mirrorCache, setMirrorCache] = useState<Record<number, AiTryOnResponse>>({});
  const [quickAiLoading, setQuickAiLoading] = useState(false);
  const [quickAiResult, setQuickAiResult] = useState<AiTryOnResponse | null>(null);
  const [quickAiError, setQuickAiError] = useState<string | null>(null);

  const {
    videoRef,
    status: cameraStatus,
    error: cameraError,
    facingMode,
    canSwitchCamera,
    startCamera,
    stopCamera,
    switchCamera,
  } = useCamera();

  const cameraActive = cameraStatus === "active";
  const mirrored = facingMode === "user";

  const { modelStatus, modelError, poseRef, telemetry } = usePoseLandmarker(videoRef, cameraActive);

  // 1. Start body measurement scan once when camera detects the user
  useEffect(() => {
    if (!cameraActive) {
      setScanStage("idle");
      return;
    }
    if (scanStage === "idle" && telemetry.bodyDetected) {
      setScanStage("scanning");
    }
  }, [cameraActive, telemetry.bodyDetected, scanStage]);

  // 2. Complete 1.5s body measurement scan and automatically fit garment (separate effect so timer is never cancelled!)
  useEffect(() => {
    if (scanStage !== "scanning") return;
    const timer = window.setTimeout(() => {
      const pose = poseRef.current;
      if (pose) {
        const hipW = Math.max(
          0.05,
          Math.hypot(pose.leftHip.x - pose.rightHip.x, pose.leftHip.y - pose.rightHip.y)
        );
        const ratio = Number((pose.shoulderWidthNorm / hipW).toFixed(2));
        const shape = ratio >= 1.2 ? "Athletic" : ratio <= 0.9 ? "Pear" : "Balanced";
        const recSize = pose.shoulderWidthNorm > 0.34 ? "L" : pose.shoulderWidthNorm < 0.22 ? "S" : "M";
        setLiveMeasureSummary({ shape, recommendedSize: recSize, shoulderToHip: ratio });
        setSelectedSize((prev) =>
          selectedProduct?.available_sizes?.includes(recSize) ? recSize : prev
        );
      }
      setScanStage("fitted");
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [scanStage]);

  // Load catalog and pre-select product from ?product=<id>
  useEffect(() => {
    fetchProducts().then((list) => {
      setProducts(list);
      const paramId = Number(searchParams.get("product"));
      const initial = list.find((p) => p.id === paramId) || list[0] || null;
      if (initial) {
        setSelectedProduct(initial);
        if (initial.available_sizes?.length) setSelectedSize(initial.available_sizes[0]);
        if (initial.available_colors?.length) setSelectedColor(initial.available_colors[0].name);
      }
    });
  }, []);

  // Generate (or replay from session cache) the captured customer wearing `product`
  const generateForProduct = async (
    product: Product,
    personBlob: Blob,
    landmarks?: Record<string, { x: number; y: number; z?: number }>,
    profileId?: string
  ) => {
    const seq = ++requestSeqRef.current;

    // Instant replay if customer already tried this garment in this session
    if (mirrorCache[product.id]) {
      setQuickAiResult({ ...mirrorCache[product.id], cached: true });
      setQuickAiError(null);
      setQuickAiLoading(false);
      return;
    }

    setQuickAiLoading(true);
    setQuickAiError(null);
    try {
      const garmentUrl =
        product.garment_asset?.resolved_transparent_image ||
        product.garment_asset?.resolved_front_image ||
        "/garments/heather-grey-heavyweight-tee.png";
      const garmentBlob = await (await fetch(garmentUrl)).blob();

      const res = await runAiVirtualTryOn({
        personBlob,
        garmentBlob,
        garmentCategory: product.garment_asset?.garment_category || "tshirts",
        landmarks,
        bodyProfileId: profileId,
      });
      if (seq !== requestSeqRef.current) return; // Ignore stale response if user switched outfits again
      setMirrorCache((prev) => ({ ...prev, [product.id]: res }));
      setQuickAiResult(res);
    } catch {
      if (seq !== requestSeqRef.current) return;
      setQuickAiError("AI Try-On service could not process this garment. Tap Retry or check FastAPI.");
    } finally {
      if (seq === requestSeqRef.current) {
        setQuickAiLoading(false);
      }
    }
  };

  // Switch outfit instantaneously while keeping camera & body profile active
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    if (product.available_sizes?.length) setSelectedSize(product.available_sizes[0]);
    if (product.available_colors?.length) setSelectedColor(product.available_colors[0].name);
    setSearchParams({ product: String(product.id) }, { replace: true });

    // If customer already captured their mirror look, automatically dress them in the new garment!
    if (capturedPersonBlob) {
      generateForProduct(product, capturedPersonBlob, capturedLandmarks, bodyProfile?.profile_id);
    }

    createTryOnSession({
      product: product.id,
      render_mode: capturedPersonBlob ? "ai_service" : renderMode,
      session_status: "active",
    }).catch(() => {});
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) return;
    await addToCart(selectedProduct, selectedSize, selectedColor, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleQuickAiTryOn = async () => {
    const video = videoRef.current;
    if (!video || !cameraActive || !selectedProduct) return;
    setQuickAiLoading(true);
    setQuickAiError(null);
    try {
      const cap = document.createElement("canvas");
      cap.width = video.videoWidth || 640;
      cap.height = video.videoHeight || 480;
      const ctx = cap.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      if (mirrored) {
        ctx.translate(cap.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, cap.width, cap.height);
      const dataUrl = cap.toDataURL("image/jpeg", 0.92);
      const personBlob = await new Promise<Blob>((resolve, reject) =>
        cap.toBlob((b) => (b ? resolve(b) : reject(new Error("Capture failed"))), "image/jpeg", 0.92)
      );

      const pose = poseRef.current;
      const landmarks = pose
        ? {
            left_shoulder: { x: mirrored ? 1 - pose.leftShoulder.x : pose.leftShoulder.x, y: pose.leftShoulder.y, z: pose.leftShoulder.z },
            right_shoulder: { x: mirrored ? 1 - pose.rightShoulder.x : pose.rightShoulder.x, y: pose.rightShoulder.y, z: pose.rightShoulder.z },
            left_elbow: { x: mirrored ? 1 - pose.leftElbow.x : pose.leftElbow.x, y: pose.leftElbow.y, z: pose.leftElbow.z },
            left_wrist: { x: mirrored ? 1 - pose.leftWrist.x : pose.leftWrist.x, y: pose.leftWrist.y, z: pose.leftWrist.z },
            left_hip: { x: mirrored ? 1 - pose.leftHip.x : pose.leftHip.x, y: pose.leftHip.y, z: pose.leftHip.z },
            right_hip: { x: mirrored ? 1 - pose.rightHip.x : pose.rightHip.x, y: pose.rightHip.y, z: pose.rightHip.z },
          }
        : undefined;

      setCapturedPersonBlob(personBlob);
      setCapturedImageUrl(dataUrl);
      setCapturedLandmarks(landmarks);
      setMirrorCache({});

      // 1. Analyze body & create reusable calibrated body profile
      const parsedHeight = heightCmInput ? Number(heightCmInput) : undefined;
      let profileId: string | undefined;
      let analyzedProfile: BodyProfileResponse | undefined;
      try {
        const profile = await analyzeCustomerBody({
          personBlob,
          landmarks,
          heightCm: parsedHeight,
        });
        analyzedProfile = profile;
        setBodyProfile(profile);
        profileId = profile.profile_id;
        if (profile.recommended_size && selectedProduct.available_sizes?.includes(profile.recommended_size)) {
          setSelectedSize(profile.recommended_size);
        }
      } catch {
        // Continue to try-on even if body analysis is unavailable
      }

      // Persist session + reusable body profile to Django backend (non-blocking)
      createTryOnSession({
        product: selectedProduct.id,
        render_mode: "ai_service",
        session_status: "active",
        body_profile: analyzedProfile ? (analyzedProfile as unknown as Record<string, unknown>) : {},
      }).catch(() => {});

      // 2. Generate customer wearing the selected garment
      await generateForProduct(selectedProduct, personBlob, landmarks, profileId);
    } catch {
      setQuickAiError("AI Try-On service could not capture this frame. Check FastAPI service.");
      setQuickAiLoading(false);
    }
  };

  const handleStartCountdownCapture = () => {
    if (countdownSec !== null) return;
    setCountdownSec(3);
    const interval = window.setInterval(() => {
      setCountdownSec((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(interval);
          setTimeout(() => handleQuickAiTryOn(), 50);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleRetakeMirrorLook = () => {
    setCapturedPersonBlob(null);
    setCapturedImageUrl(null);
    setQuickAiResult(null);
    setQuickAiError(null);
  };

  const renderModeLabel =
    renderMode === "overlay_2d"
      ? "2D Pose Overlay (Prototype)"
      : renderMode === "mesh_3d"
      ? "3D WebGL Mesh (Prototype)"
      : "FastAPI AI Try-On Engine";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#09090B] text-white">
      {/* Top Studio Header */}
      <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-white/10 bg-[#0D0D0F]/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Store</span>
          </Link>
          <span className="font-serif text-lg tracking-[0.22em] text-white">ATELIER V</span>
          <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-neutral-300 md:inline">
            Live Fitting Room
          </span>
        </div>

        {/* Engine Mode Switcher (clearly separating prototype vs 3D vs AI service) */}
        <div className="hidden items-center rounded-full border border-white/15 bg-white/5 p-0.5 lg:flex">
          {(
            [
              ["ai_service", "AI Dressing Mirror"],
              ["overlay_2d", "2D AR Prototype"],
              ["mesh_3d", "3D WebGL Prototype"],
            ] as Array<[RenderEngineMode, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setRenderMode(mode)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                renderMode === mode ? "bg-white text-obsidian" : "text-neutral-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mobile product sheet toggle */}
          <button
            type="button"
            onClick={() => setMobilePanelOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-neutral-200 lg:hidden"
          >
            <Info className="h-3.5 w-3.5" />
            <span>Details</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-obsidian"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({cart.total_items})</span>
          </button>
        </div>
      </header>

      {/* Main Content Area: Live Camera Stage + Desktop Right Product Panel */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Live Camera Viewport */}
        <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`h-full w-full ${fitMode === "contain" ? "object-contain" : "object-cover"} transition-opacity duration-300 ${
              cameraActive ? "opacity-100" : "opacity-0"
            } ${mirrored ? "-scale-x-100" : ""}`}
          />

          {/* Live Body-Tracked Garment Preview (auto-scans body for 1.8s, then auto-wears cloth over existing clothes) */}
          {cameraActive && renderMode !== "mesh_3d" && !capturedImageUrl && (
            <GarmentCanvasOverlay
              videoRef={videoRef}
              poseRef={poseRef}
              selectedProduct={selectedProduct}
              mirrored={mirrored}
              showSkeleton={showSkeleton}
              adjustments={adjustments}
              fitMode={fitMode}
              scanning={scanStage === "scanning"}
              active={cameraActive}
            />
          )}

          {cameraActive && renderMode === "mesh_3d" && !capturedImageUrl && (
            <ThreeGarmentOverlay
              videoRef={videoRef}
              poseRef={poseRef}
              selectedProduct={selectedProduct}
              mirrored={mirrored}
              adjustments={adjustments}
              fitMode={fitMode}
              active={cameraActive}
            />
          )}

          {/* Top-Left Live Tracking Telemetry Pill */}
          {cameraActive && (
            <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 text-[11px] backdrop-blur-md">
                <span
                  className={`h-2 w-2 rounded-full ${
                    modelStatus === "loading"
                      ? "animate-pulse bg-amber-400"
                      : telemetry.bodyDetected
                      ? "bg-emerald-400"
                      : "bg-red-400"
                  }`}
                />
                <span>
                  {modelStatus === "loading"
                    ? "Loading Pose Landmarker..."
                    : modelStatus === "error"
                    ? "Pose Model Error"
                    : scanStage === "scanning"
                    ? "Measuring Your Body Proportions..."
                    : telemetry.bodyDetected
                    ? `Body Fitted${liveMeasureSummary ? ` · ${liveMeasureSummary.shape} (Size ${liveMeasureSummary.recommendedSize})` : ""} · ${telemetry.fps} FPS`
                    : "Step back so shoulders are visible"}
                </span>
              </div>

              <span className="rounded-full border border-white/10 bg-black/55 px-3 py-1.5 text-[10px] uppercase tracking-wider text-neutral-300 backdrop-blur-md">
                {renderModeLabel}
              </span>

              {modelError && (
                <span className="rounded-full border border-red-400/40 bg-red-600/80 px-3 py-1 text-[10px] text-white">
                  {modelError}
                </span>
              )}
            </div>
          )}

          {/* Subtle Framing Guide when camera is live but body not yet detected */}
          {cameraActive && modelStatus === "ready" && !telemetry.bodyDetected && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center">
              <div className="h-64 w-44 rounded-[48px] border-2 border-dashed border-white/40 sm:h-80 sm:w-56" />
              <p className="mt-3 rounded-full bg-black/65 px-4 py-1.5 text-xs text-white backdrop-blur-md">
                Step back slightly so your shoulders are in frame
              </p>
            </div>
          )}

          {/* Floating Camera Controls (Top-Right of Video Stage) */}
          {cameraActive && (
            <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
              {scanStage === "fitted" && (
                <button
                  type="button"
                  onClick={() => setScanStage("idle")}
                  title="Re-measure body proportions"
                  className="rounded-full border border-emerald-400/35 bg-black/60 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 backdrop-blur-md transition hover:bg-black/80"
                >
                  Re-Scan
                </button>
              )}

              <button
                type="button"
                onClick={() => setFitMode((m) => (m === "contain" ? "cover" : "contain"))}
                title="Toggle Wide 1x View vs Full Fill"
                className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-black/80"
              >
                {fitMode === "contain" ? "1x Wide" : "Fill"}
              </button>

              <button
                type="button"
                onClick={() => setShowSkeleton((s) => !s)}
                title="Toggle Pose Landmarks Skeleton"
                className={`rounded-full border p-2.5 backdrop-blur-md transition ${
                  showSkeleton
                    ? "border-emerald-400 bg-emerald-500/25 text-emerald-200"
                    : "border-white/15 bg-black/60 text-white hover:bg-black/80"
                }`}
                aria-label="Toggle pose skeleton"
              >
                <Activity className="h-4 w-4" />
              </button>

              {canSwitchCamera && (
                <button
                  type="button"
                  onClick={switchCamera}
                  title="Switch Front / Rear Camera"
                  className="rounded-full border border-white/15 bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:bg-black/80"
                  aria-label="Switch camera"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={stopCamera}
                title="Stop Camera"
                className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-600/80 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-red-600"
              >
                <CameraOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Stop</span>
              </button>
            </div>
          )}

          {/* One-Tap AI Dressing Mirror Capture Controls (Bottom-Right of Live Camera) */}
          {cameraActive && selectedProduct && !capturedImageUrl && (
            <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2">
              {quickAiError && (
                <div className="max-w-xs rounded-lg bg-red-600/90 px-3 py-1.5 text-[11px] text-white shadow-lg">
                  {quickAiError}
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={quickAiLoading || countdownSec !== null}
                  onClick={handleStartCountdownCapture}
                  title="3-second hands-free mirror capture"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/70 px-3.5 py-2.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/90 disabled:opacity-50"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span>{countdownSec !== null ? `${countdownSec}s...` : "3s Timer"}</span>
                </button>
                <button
                  type="button"
                  disabled={quickAiLoading}
                  onClick={handleQuickAiTryOn}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-obsidian shadow-xl transition hover:bg-neutral-200 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {quickAiLoading ? "Generating Fit..." : "AI Mirror Try-On"}
                </button>
              </div>
            </div>
          )}

          {/* Hands-Free Countdown Overlay */}
          {countdownSec !== null && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-black/30">
              <span className="font-serif text-8xl font-semibold text-white drop-shadow-2xl">
                {countdownSec}
              </span>
            </div>
          )}

          {/* Hybrid AI Mirror Split-Screen Comparison View (Original vs Virtual Try-On) */}
          {capturedImageUrl && (
            <div className="absolute inset-0 z-30">
              <BeforeAfterMirror
                originalImageUrl={capturedImageUrl}
                tryOnResult={quickAiResult}
                selectedProduct={selectedProduct}
                loading={quickAiLoading}
                error={quickAiError}
                onRetake={handleRetakeMirrorLook}
                onRetry={() => {
                  if (selectedProduct && capturedPersonBlob) {
                    generateForProduct(
                      selectedProduct,
                      capturedPersonBlob,
                      capturedLandmarks,
                      bodyProfile?.profile_id
                    );
                  }
                }}
              />
            </div>
          )}

          {/* Pre-Start Camera Consent & Permission Prompt (NEVER auto-starts secretly) */}
          {!cameraActive && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-b from-[#111114] to-[#08080A] p-6">
              <div className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-obsidian">
                  <Camera className="h-6 w-6" />
                </div>

                <h1 className="mt-5 font-serif text-3xl text-white">Live Virtual Fitting Room</h1>
                <p className="mt-2.5 text-xs leading-relaxed text-neutral-300">
                  Allow camera access to try on{" "}
                  <span className="font-semibold text-white">
                    {selectedProduct?.name || "the collection"}
                  </span>{" "}
                  live. MediaPipe Pose Landmarker tracks your body locally in your browser — video is never
                  recorded or uploaded without your explicit consent.
                </p>

                {cameraError && (
                  <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/15 p-3 text-left text-xs text-red-200">
                    {cameraError}
                  </div>
                )}

                {modelError && (
                  <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/15 p-3 text-left text-xs text-amber-200">
                    {modelError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => startCamera()}
                  disabled={cameraStatus === "requesting"}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-neutral-200 disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" />
                  {cameraStatus === "requesting" ? "Requesting Camera Access..." : "Start Live Camera"}
                </button>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-neutral-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Local on-device pose detection · Zero stored video
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Right Side Panel (Desktop persistent, Mobile slide-over) */}
        <aside
          className={`${
            mobilePanelOpen ? "fixed inset-y-14 right-0 z-30 flex w-80 shadow-2xl" : "hidden"
          } flex-col overflow-y-auto border-l border-white/10 bg-[#0E0E11] p-5 lg:static lg:flex lg:w-80 xl:w-96`}
        >
          <div className="flex items-center justify-between lg:hidden">
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Selected Outfit
            </span>
            <button type="button" onClick={() => setMobilePanelOpen(false)} aria-label="Close panel">
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedProduct ? (
            <div className="space-y-5">
              {/* Selected Garment Info */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-20 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                  <img
                    src={
                      selectedProduct.garment_asset?.resolved_thumbnail ||
                      "/garments/heather-grey-heavyweight-tee.png"
                    }
                    alt={selectedProduct.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                    {selectedProduct.brand} · {selectedProduct.gender}
                  </p>
                  <h2 className="truncate font-serif text-xl text-white">{selectedProduct.name}</h2>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    ${Number(selectedProduct.price).toFixed(2)}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-neutral-400">{selectedProduct.description}</p>

              {/* Size & Color */}
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-neutral-400">Size</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(selectedProduct.available_sizes || ["S", "M", "L"]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          selectedSize === sz
                            ? "border-white bg-white text-obsidian"
                            : "border-white/20 text-neutral-300 hover:border-white/50"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedProduct.available_colors?.length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-neutral-400">
                      Color: <span className="text-white">{selectedColor}</span>
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {selectedProduct.available_colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`h-6 w-6 rounded-full border-2 transition ${
                            selectedColor === c.name ? "border-white scale-110" : "border-white/30"
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-neutral-200"
              >
                {addedFeedback ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {addedFeedback ? "Added to Bag" : `Add to Cart · $${Number(selectedProduct.price).toFixed(0)}`}
              </button>

              {/* Mobile Render Engine Selector */}
              <div className="lg:hidden">
                <p className="text-[10px] uppercase tracking-widest text-neutral-400">Rendering Engine</p>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  {(
                    [
                      ["overlay_2d", "2D"],
                      ["mesh_3d", "3D"],
                      ["ai_service", "AI"],
                    ] as Array<[RenderEngineMode, string]>
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setRenderMode(mode)}
                      className={`rounded-lg py-1.5 text-xs font-medium ${
                        renderMode === mode ? "bg-white text-obsidian" : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Height Calibration & Reusable Body Profile Card */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-200">
                    <Ruler className="h-3.5 w-3.5" /> Body Profile &amp; Fit
                  </span>
                  {bodyProfile && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                      Rec: Size {bodyProfile.recommended_size}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={120}
                    max={230}
                    placeholder="Height (cm) optional"
                    value={heightCmInput}
                    onChange={(e) => setHeightCmInput(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-white focus:outline-none"
                  />
                </div>

                {bodyProfile ? (
                  <div className="mt-2.5 space-y-1 text-[11px] text-neutral-300">
                    <p className="capitalize">
                      Shape: <span className="font-medium text-white">{String(bodyProfile.proportions.body_shape || "balanced").replace("_", " ")}</span>
                    </p>
                    {bodyProfile.estimated_measurements_cm ? (
                      <p className="text-[10px] text-neutral-400">
                        Height-calibrated estimates: Shoulder ~{bodyProfile.estimated_measurements_cm.shoulder_width_cm}cm · Chest ~{bodyProfile.estimated_measurements_cm.chest_circumference_cm}cm · Waist ~{bodyProfile.estimated_measurements_cm.waist_circumference_cm}cm
                      </p>
                    ) : (
                      <p className="text-[10px] text-neutral-400">
                        Proportions analyzed (enter height in cm for calibrated size estimates).
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[10px] text-neutral-400">
                    Tap &quot;AI Mirror Try-On&quot; to analyze your body proportions &amp; create a reusable session profile.
                  </p>
                )}
              </div>

              {/* Session Outfit Lookbook (Compare previously tried garments instantly) */}
              {Object.keys(mirrorCache).length > 0 && (
                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-300">
                    Tried Outfits ({Object.keys(mirrorCache).length}) · Click to Compare
                  </p>
                  <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                    {Object.entries(mirrorCache).map(([prodIdStr, cachedRes]) => {
                      const prod = products.find((p) => p.id === Number(prodIdStr));
                      if (!prod) return null;
                      const isCurrent = selectedProduct?.id === prod.id;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => handleSelectProduct(prod)}
                          className={`flex-shrink-0 overflow-hidden rounded-lg border transition ${
                            isCurrent ? "border-white ring-1 ring-white" : "border-white/15 opacity-75 hover:opacity-100"
                          }`}
                          title={`Compare ${prod.name}`}
                        >
                          <img
                            src={cachedRes.result_image_base64}
                            alt={prod.name}
                            className="h-16 w-12 object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Fit Calibration Sliders (for 2D/3D prototype renderers) */}
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-200">
                    <Sliders className="h-3.5 w-3.5" /> Fit Calibration
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdjustments(DEFAULT_FIT_ADJUSTMENTS)}
                    className="text-[10px] text-neutral-400 underline hover:text-white"
                  >
                    Reset
                  </button>
                </div>

                <div className="mt-3 space-y-2.5 text-[11px]">
                  <label className="block">
                    <div className="flex justify-between text-neutral-400">
                      <span>Scale</span>
                      <span>{Math.round(adjustments.scaleMultiplier * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.35}
                      step={0.02}
                      value={adjustments.scaleMultiplier}
                      onChange={(e) =>
                        setAdjustments((a) => ({ ...a, scaleMultiplier: Number(e.target.value) }))
                      }
                      className="mt-1 w-full accent-white"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between text-neutral-400">
                      <span>Vertical Offset</span>
                      <span>{adjustments.verticalOffsetPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={-80}
                      max={80}
                      step={2}
                      value={adjustments.verticalOffsetPx}
                      onChange={(e) =>
                        setAdjustments((a) => ({ ...a, verticalOffsetPx: Number(e.target.value) }))
                      }
                      className="mt-1 w-full accent-white"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between text-neutral-400">
                      <span>Opacity</span>
                      <span>{Math.round(adjustments.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.0}
                      step={0.02}
                      value={adjustments.opacity}
                      onChange={(e) =>
                        setAdjustments((a) => ({ ...a, opacity: Number(e.target.value) }))
                      }
                      className="mt-1 w-full accent-white"
                    />
                  </label>
                </div>
              </div>

              {/* Honest Prototype vs AI Separation Notice */}
              {renderMode !== "ai_service" ? (
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-neutral-400">
                  <p className="flex items-center gap-1.5 font-medium text-neutral-200">
                    <Eye className="h-3.5 w-3.5" />
                    {renderMode === "overlay_2d"
                      ? "Prototype 2D Pose Overlay"
                      : "Prototype 3D WebGL Mesh"}
                  </p>
                  <p className="mt-1">
                    Renders a pose-tracked garment locally at 60 FPS. Switch to{" "}
                    <button
                      type="button"
                      onClick={() => setRenderMode("ai_service")}
                      className="text-white underline"
                    >
                      AI Try-On Service
                    </button>{" "}
                    for server-side FastAPI try-on processing.
                  </p>
                </div>
              ) : (
                <AiTryOnPanel
                  videoRef={videoRef}
                  poseRef={poseRef}
                  selectedProduct={selectedProduct}
                  cameraActive={cameraActive}
                />
              )}

              {/* Quick link to product page */}
              <Link
                to={`/products/${selectedProduct.id}`}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" /> View Full Product Details
              </Link>
            </div>
          ) : (
            <p className="text-xs text-neutral-400">Select a garment from the bottom carousel.</p>
          )}
        </aside>
      </div>

      {/* Bottom Horizontal Clothing Carousel (Instant Outfit Switching) */}
      <GarmentCarousel
        products={products}
        selectedProduct={selectedProduct}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onSelectProduct={handleSelectProduct}
      />
    </div>
  );
};

