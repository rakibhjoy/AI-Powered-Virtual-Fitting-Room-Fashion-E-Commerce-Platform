import { aiClient, apiClient } from "./client";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "../data/fallbackCatalog";
import {
  AiHealthResponse,
  AiTryOnResponse,
  BodyProfileResponse,
  Cart,
  Category,
  OrderInput,
  OrderResponse,
  Product,
  ProductVariant,
  RenderEngineMode,
  User,
} from "../types";

export interface ProductQueryParams {
  category?: string;
  gender?: string;
  garment_category?: string;
  search?: string;
  ordering?: string;
  min_price?: string | number;
  max_price?: string | number;
  featured?: boolean;
  new_arrival?: boolean;
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  try {
    const { data } = await apiClient.get("/products/", { params });
    return Array.isArray(data) ? data : data.results ?? [];
  } catch {
    // Graceful fallback so fitting room & storefront remain usable if backend is offline
    return FALLBACK_PRODUCTS.filter((p) => {
      if (params.gender && p.gender !== params.gender) return false;
      if (params.category && p.category_detail?.slug !== params.category) return false;
      if (params.garment_category && p.garment_asset?.garment_category !== params.garment_category) return false;
      if (params.featured && !p.is_featured) return false;
      if (params.new_arrival && !p.is_new_arrival) return false;
      if (params.min_price && Number(p.price) < Number(params.min_price)) return false;
      if (params.max_price && Number(p.price) > Number(params.max_price)) return false;
      if (params.search) {
        const q = params.search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }
}

export async function fetchProductById(id: number): Promise<Product> {
  try {
    const { data } = await apiClient.get(`/products/${id}/`);
    return data;
  } catch {
    const found = FALLBACK_PRODUCTS.find((p) => p.id === id);
    if (!found) throw new Error("Product not found");
    return found;
  }
}

export async function fetchProductVariants(id: number): Promise<ProductVariant[]> {
  try {
    const { data } = await apiClient.get(`/products/${id}/variants/`);
    return Array.isArray(data) ? data : data.results ?? [];
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.id === id)?.variants ?? [];
  }
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const { data } = await apiClient.get("/categories/");
    return Array.isArray(data) ? data : data.results ?? [];
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function createProduct(payload: Record<string, unknown>): Promise<Product> {
  const { data } = await apiClient.post("/products/", payload);
  return data;
}

export async function registerUser(payload: {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}): Promise<{ user: User; tokens: { access: string; refresh: string } }> {
  const { data } = await apiClient.post("/auth/register/", payload);
  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ user: User; tokens: { access: string; refresh: string } }> {
  const { data } = await apiClient.post("/auth/login/", payload);
  return data;
}

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await apiClient.get("/auth/me/");
  return data;
}

export async function fetchCart(): Promise<Cart> {
  const { data } = await apiClient.get("/cart/");
  return data;
}

export async function addCartItem(payload: {
  product_id: number;
  variant_id?: number | null;
  size: string;
  color: string;
  quantity?: number;
}): Promise<Cart> {
  const { data } = await apiClient.post("/cart/add/", payload);
  return data;
}

export async function updateCartItemQty(itemId: number, quantity: number): Promise<Cart> {
  const { data } = await apiClient.patch(`/cart/items/${itemId}/`, { quantity });
  return data;
}

export async function removeCartItem(itemId: number): Promise<Cart> {
  const { data } = await apiClient.delete(`/cart/items/${itemId}/`);
  return data;
}

export async function createOrder(payload: OrderInput): Promise<OrderResponse> {
  const { data } = await apiClient.post("/orders/", payload);
  return data;
}

export async function createTryOnSession(payload: {
  product: number;
  render_mode: RenderEngineMode;
  session_status?: string;
  body_profile?: Record<string, unknown>;
}): Promise<{ session_id: string }> {
  const { data } = await apiClient.post("/tryon/session/", payload);
  return data;
}

// FastAPI AI Service calls
export async function fetchAiHealth(): Promise<AiHealthResponse> {
  const { data } = await aiClient.get("/ai/health/");
  return data;
}

export async function processGarmentAsset(file: File, garmentCategory: string) {
  const form = new FormData();
  form.append("garment_image", file);
  form.append("garment_category", garmentCategory);
  const { data } = await aiClient.post("/ai/garment/process/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function analyzeCustomerBody(params: {
  personBlob: Blob;
  landmarks?: Record<string, { x: number; y: number; z?: number }>;
  heightCm?: number;
}): Promise<BodyProfileResponse> {
  const form = new FormData();
  form.append("person_image", params.personBlob, "mirror_frame.jpg");
  if (params.landmarks) {
    form.append("landmarks_json", JSON.stringify(params.landmarks));
  }
  if (params.heightCm && params.heightCm >= 120 && params.heightCm <= 230) {
    form.append("height_cm", String(params.heightCm));
  }
  const { data } = await aiClient.post("/ai/body/analyze/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function runAiVirtualTryOn(params: {
  personBlob: Blob;
  garmentBlob: Blob;
  garmentCategory: string;
  landmarks?: Record<string, { x: number; y: number }>;
  bodyProfileId?: string;
  onStageChange?: (stage: string) => void;
}): Promise<AiTryOnResponse> {
  const form = new FormData();
  form.append("person_image", params.personBlob, "camera_frame.jpg");
  form.append("garment_image", params.garmentBlob, "garment.png");
  form.append("garment_category", params.garmentCategory);
  if (params.landmarks) {
    form.append("landmarks_json", JSON.stringify(params.landmarks));
  }
  if (params.bodyProfileId) {
    form.append("body_profile_id", params.bodyProfileId);
  }

  params.onStageChange?.("Preparing garment");
  const { data: job } = await aiClient.post("/ai/jobs/generate/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (job.status === "completed") {
    params.onStageChange?.("Try-on completed");
    const { data: result } = await aiClient.get(`/ai/jobs/result/${job.job_id}/`);
    return result;
  }

  // Poll async background job status until completed or failed
  for (let attempt = 0; attempt < 90; attempt++) {
    await new Promise((r) => setTimeout(r, 600));
    const { data: st } = await aiClient.get(`/ai/jobs/status/${job.job_id}/`);
    if (st.stage) params.onStageChange?.(st.stage);
    if (st.status === "completed") {
      const { data: result } = await aiClient.get(`/ai/jobs/result/${job.job_id}/`);
      return result;
    }
    if (st.status === "failed") {
      params.onStageChange?.("Generation failed");
      throw new Error(st.error || "Generation failed");
    }
  }
  throw new Error("AI try-on job timed out.");
}

