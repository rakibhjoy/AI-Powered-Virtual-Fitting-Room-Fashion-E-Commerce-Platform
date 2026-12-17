export interface Category {
  id: number;
  name: string;
  slug: string;
  gender: "men" | "women" | "unisex";
  description: string;
  is_active: boolean;
  product_count?: number;
}

export interface ProductVariant {
  id: number;
  product: number;
  size: string;
  color: string;
  color_hex: string;
  sku: string;
  stock: number;
  price: string;
}

export interface GarmentAssetMetadata {
  anchor?: "torso" | "full" | "lower";
  widthScale?: number;
  heightScale?: number;
  yOffsetRatio?: number;
}

export interface GarmentAsset {
  id?: number;
  resolved_front_image: string;
  resolved_transparent_image: string;
  resolved_thumbnail: string;
  optional_3d_model?: string | null;
  garment_category: "tshirts" | "shirts" | "dresses" | "trousers" | "jackets" | "hoodies";
  asset_metadata: GarmentAssetMetadata;
}

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  category: number;
  category_detail?: Category;
  gender: "men" | "women" | "unisex";
  brand: string;
  stock: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  created_at: string;
  variants: ProductVariant[];
  garment_asset?: GarmentAsset;
  available_colors: ColorOption[];
  available_sizes: string[];
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_staff?: boolean;
}

export interface CartItem {
  id: number;
  product: number;
  product_detail: Product;
  variant?: number | null;
  size: string;
  color: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface Cart {
  id?: number;
  session_key?: string;
  items: CartItem[];
  subtotal: string;
  total_items: number;
}

export interface OrderInput {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  shipping_country: string;
  payment_provider: "stripe_intent" | "cod";
  items?: Array<{
    product_id: number;
    variant_id?: number | null;
    size: string;
    color: string;
    quantity: number;
  }>;
}

export interface OrderResponse {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  subtotal: string;
  shipping_cost: string;
  tax: string;
  total: string;
  status: string;
  payment_provider: string;
  payment_reference: string;
  created_at: string;
}

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface BodyPoseLandmarks {
  nose?: LandmarkPoint;
  neck?: LandmarkPoint;
  leftShoulder: LandmarkPoint;
  rightShoulder: LandmarkPoint;
  leftElbow: LandmarkPoint;
  rightElbow: LandmarkPoint;
  leftWrist: LandmarkPoint;
  rightWrist: LandmarkPoint;
  leftHip: LandmarkPoint;
  rightHip: LandmarkPoint;
  bodyCenter: { x: number; y: number };
  shoulderAngleRad: number;
  shoulderWidthNorm: number;
  torsoHeightNorm: number;
  bodyScale?: number;
  bodyOrientationDeg: number;
  confidence: number;
}

export type RenderEngineMode = "overlay_2d" | "mesh_3d" | "ai_service";

export interface AiHealthResponse {
  status: string;
  service: string;
  version: string;
  active_provider: string;
  external_vton_configured: boolean;
  is_generative_ai_ready?: boolean;
  hardware: {
    cuda_available: boolean;
    cuda_device_count: number;
    opencl_available: boolean;
    active_device: string;
  };
}

export interface BodyProfileResponse {
  profile_id: string;
  ready_for_tryon: boolean;
  calibration_status: string;
  guidance: string;
  checks: {
    person_visible: boolean;
    upper_body_visible: boolean;
    full_body_visible: boolean;
    front_facing: boolean;
    distance_status: string;
    lighting: { status: string; score: number; message: string };
  };
  proportions: Record<string, string | number>;
  estimated_measurements_cm: Record<string, number> | null;
  recommended_size: string;
}

export interface AiTryOnResponse {
  status: string;
  provider: string;
  engine_type: string;
  is_generative_ai: boolean;
  cached?: boolean;
  disclaimer: string;
  processing_ms: number;
  result_image_base64: string;
  quality_check?: {
    face_preservation_score?: number;
    garment_color_fidelity?: number;
    overall_quality_pass?: boolean;
  };
  metadata: Record<string, unknown>;
}

