import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { BodyPoseLandmarks, Product } from "../../types";
import { computeGarmentTransform, FitAdjustments, VideoFitMode } from "../../utils/garmentGeometry";

interface ThreeGarmentOverlayProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  poseRef: React.MutableRefObject<BodyPoseLandmarks | null>;
  selectedProduct: Product | null;
  mirrored: boolean;
  adjustments: FitAdjustments;
  fitMode?: VideoFitMode;
  active: boolean;
}

/**
 * Persistent GPU-Accelerated 3D WebGL Garment Mesh Renderer (Three.js).
 *
 * Keeps a single WebGLRenderer alive across garment switches (zero flicker or camera restart),
 * deforms a 16x16 cylindrical torso mesh with dynamic waist taper & cloth sway, and projects
 * coordinates using the exact `object-contain` / `object-cover` video viewport rect.
 */
export const ThreeGarmentOverlay: React.FC<ThreeGarmentOverlayProps> = ({
  videoRef,
  poseRef,
  selectedProduct,
  mirrored,
  adjustments,
  fitMode = "contain",
  active,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const textureLoaderRef = useRef<THREE.TextureLoader | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const textureAspectRef = useRef<number>(0.8);

  const productRef = useRef<Product | null>(selectedProduct);
  const mirroredRef = useRef<boolean>(mirrored);
  const adjustmentsRef = useRef<FitAdjustments>(adjustments);
  const fitModeRef = useRef<VideoFitMode>(fitMode);

  productRef.current = selectedProduct;
  mirroredRef.current = mirrored;
  adjustmentsRef.current = adjustments;
  fitModeRef.current = fitMode;

  // Swap 3D garment texture instantaneously with cache (never tears down WebGL context)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const src =
      selectedProduct?.garment_asset?.resolved_transparent_image ||
      selectedProduct?.garment_asset?.resolved_front_image;
    if (!src) return;

    const applyTexture = (tex: THREE.Texture) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.map = tex;
      mat.needsUpdate = true;
      const img = tex.image as HTMLImageElement | undefined;
      if (img && img.naturalWidth && img.naturalHeight) {
        textureAspectRef.current = img.naturalWidth / img.naturalHeight;
      }
    };

    const cached = textureCacheRef.current.get(src);
    if (cached) {
      applyTexture(cached);
      return;
    }

    const loader = textureLoaderRef.current || new THREE.TextureLoader();
    textureLoaderRef.current = loader;
    loader.setCrossOrigin("anonymous");
    loader.load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      textureCacheRef.current.set(src, tex);
      applyTexture(tex);
    });
  }, [selectedProduct]);

  useEffect(() => {
    if (!active || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, -1000, 1000);
    camera.position.z = 500;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 3-point studio lighting for realistic cylindrical fabric shading
    const ambient = new THREE.AmbientLight(0xffffff, 0.78);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.65);
    keyLight.position.set(140, 220, 380);
    const rimLight = new THREE.DirectionalLight(0xeef2ff, 0.25);
    rimLight.position.set(-180, 60, 150);
    scene.add(ambient, keyLight, rimLight);

    // Subdivided 16x16 cylindrical torso mesh
    const geo = new THREE.PlaneGeometry(1, 1, 16, 16);
    const pos = geo.attributes.position;
    const baseX: number[] = [];
    const baseZ: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Cylindrical chest curvature + subtle natural waist contour
      const zCurve = Math.cos(x * Math.PI) * 0.16 * (1 - Math.abs(y) * 0.25);
      pos.setZ(i, zCurve);
      baseX.push(x);
      baseZ.push(zCurve);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.05,
      opacity: adjustmentsRef.current.opacity,
      roughness: 0.82,
      metalness: 0.03,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    meshRef.current = mesh;

    // Load initial texture
    const initSrc =
      productRef.current?.garment_asset?.resolved_transparent_image ||
      productRef.current?.garment_asset?.resolved_front_image;
    if (initSrc) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      textureLoaderRef.current = loader;
      loader.load(initSrc, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        textureCacheRef.current.set(initSrc, tex);
        mat.map = tex;
        mat.needsUpdate = true;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth && img.naturalHeight) {
          textureAspectRef.current = img.naturalWidth / img.naturalHeight;
        }
      });
    }

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth || 640;
      const h = mountRef.current.clientHeight || 480;
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const pose = poseRef.current;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;

      if (pose && mat.map) {
        const video = videoRef.current;
        const transform = computeGarmentTransform(
          pose,
          w,
          h,
          productRef.current?.garment_asset?.asset_metadata,
          mirroredRef.current,
          adjustmentsRef.current,
          video?.videoWidth || w,
          video?.videoHeight || h,
          textureAspectRef.current,
          fitModeRef.current
        );

        mesh.visible = true;
        mesh.position.set(transform.centerX - w / 2, h / 2 - transform.centerY, 0);
        mesh.scale.set(transform.width, transform.height, 130);
        mesh.rotation.z = -transform.rotationRad;
        mesh.rotation.y = THREE.MathUtils.degToRad(
          Math.max(-32, Math.min(32, pose.bodyOrientationDeg * 0.6))
        );
        mat.opacity = adjustmentsRef.current.opacity;

        // Subtle dynamic hem drape wave
        const pAttr = geo.attributes.position;
        for (let i = 0; i < pAttr.count; i++) {
          const x = baseX[i];
          const y = pAttr.getY(i);
          const hemFactor = Math.max(0, 0.25 - y);
          const wave = Math.sin(x * 7 + t * 2.2) * 0.022 * hemFactor;
          pAttr.setZ(i, baseZ[i] + wave);
        }
        pAttr.needsUpdate = true;
      } else {
        mesh.visible = false;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      meshRef.current = null;
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, [active, videoRef, poseRef]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-label="3D WebGL Garment Mesh Overlay"
    />
  );
};
