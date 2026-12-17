import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Camera, CheckCircle2, Plus, Sparkles, Upload } from "lucide-react";
import {
  createProduct,
  fetchAiHealth,
  fetchCategories,
  fetchProducts,
  processGarmentAsset,
} from "../api/services";
import { useAuth } from "../context/AuthContext";
import { AiHealthResponse, Category, Product } from "../types";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [aiHealth, setAiHealth] = useState<AiHealthResponse | null>(null);

  // Garment preprocessor state (calls FastAPI /ai/garment/process/)
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState("tshirts");
  const [processing, setProcessing] = useState(false);
  const [processedPreview, setProcessedPreview] = useState<string | null>(null);
  const [processMessage, setProcessMessage] = useState<string | null>(null);

  // New Product Form
  const [name, setName] = useState("");
  const [price, setPrice] = useState("120.00");
  const [gender, setGender] = useState<"men" | "women" | "unisex">("unisex");
  const [categoryId, setCategoryId] = useState<number>(1);
  const [description, setDescription] = useState("");
  const [createStatus, setCreateStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts().then(setProducts);
    fetchCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0].id);
    });
    fetchAiHealth()
      .then(setAiHealth)
      .catch(() => setAiHealth(null));
  }, []);

  const handleGarmentProcess = async () => {
    if (!uploadFile) return;
    setProcessing(true);
    setProcessMessage(null);
    try {
      const res = await processGarmentAsset(uploadFile, uploadCategory);
      setProcessedPreview(res.transparent_png_base64);
      setProcessMessage(
        `Processed ${res.width}×${res.height}px transparent PNG (background removed: ${res.background_removed ? "yes" : "preserved alpha"}).`
      );
    } catch {
      setProcessMessage("Could not reach FastAPI AI service at port 8001.");
    } finally {
      setProcessing(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateStatus(null);
    try {
      const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
      await createProduct({
        name,
        slug,
        description: description || "Studio collection garment.",
        price,
        category: categoryId,
        gender,
        brand: "ATELIER V",
        stock: 25,
        garment_category: uploadCategory,
        transparent_image_url: "/garments/heather-grey-heavyweight-tee.png",
      });
      setCreateStatus("Product created successfully.");
      setName("");
      setDescription("");
      const refreshed = await fetchProducts();
      setProducts(refreshed);
    } catch {
      setCreateStatus("Sign in first and ensure the Django backend is running to create products.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stonewarm pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">Studio Operations</p>
          <h1 className="mt-1 font-serif text-4xl text-obsidian">Product &amp; Garment Asset Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs ${
              aiHealth ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            {aiHealth
              ? `AI Service Online (${aiHealth.active_provider} · ${aiHealth.hardware.active_device.toUpperCase()})`
              : "AI Service Offline (start FastAPI on :8001)"}
          </span>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* FastAPI Garment Preprocessor */}
        <section className="rounded-2xl border border-stonewarm bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-obsidian" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-obsidian">
              FastAPI Garment Background Removal &amp; Asset Prep
            </h2>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Upload a garment photo to <code className="rounded bg-neutral-100 px-1">POST /ai/garment/process/</code> to
            segment the foreground, generate a transparent PNG, and calculate pose anchor metadata.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-xs font-medium text-obsidian hover:border-obsidian">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadFile ? uploadFile.name : "Select Garment Image"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              />
            </label>

            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="rounded-full border border-neutral-300 px-3 py-2 text-xs"
            >
              <option value="tshirts">T-Shirts</option>
              <option value="shirts">Shirts</option>
              <option value="jackets">Jackets</option>
              <option value="hoodies">Hoodies</option>
              <option value="dresses">Dresses</option>
              <option value="trousers">Trousers</option>
            </select>

            <button
              type="button"
              disabled={!uploadFile || processing}
              onClick={handleGarmentProcess}
              className="rounded-full bg-obsidian px-5 py-2 text-xs font-medium uppercase tracking-widest text-white disabled:opacity-40"
            >
              {processing ? "Processing..." : "Process Asset"}
            </button>
          </div>

          {processMessage && (
            <p className="mt-4 flex items-center gap-2 text-xs text-neutral-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {processMessage}
            </p>
          )}

          {processedPreview && (
            <div className="mt-5 flex h-56 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-[repeating-conic-gradient(#f0f0f0_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-4">
              <img src={processedPreview} alt="Segmented garment preview" className="max-h-full object-contain" />
            </div>
          )}
        </section>

        {/* Create Product Form */}
        <section className="rounded-2xl border border-stonewarm bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-obsidian" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-obsidian">
              Add Catalog Product
            </h2>
          </div>
          {!user && (
            <p className="mt-2 text-xs text-amber-700">
              Please <Link to="/auth" className="underline">sign in</Link> to persist new products to Django.
            </p>
          )}
          <form onSubmit={handleCreateProduct} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Product Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              type="number"
              step="0.01"
              required
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "men" | "women" | "unisex")}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs"
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="unisex">Unisex</option>
            </select>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs sm:col-span-2"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              placeholder="Product description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs sm:col-span-2"
            />
            <button
              type="submit"
              className="rounded-full bg-obsidian py-2.5 text-xs font-semibold uppercase tracking-widest text-white sm:col-span-2"
            >
              Save Product
            </button>
            {createStatus && <p className="text-xs text-neutral-600 sm:col-span-2">{createStatus}</p>}
          </form>
        </section>
      </div>

      {/* Catalog Table */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-stonewarm bg-white">
        <div className="border-b border-stonewarm px-6 py-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-obsidian">
            Active Catalog ({products.length} Garments)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-[10px] uppercase tracking-widest text-neutral-500">
              <tr>
                <th className="px-6 py-3">Garment</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stonewarm">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-alabaster/60">
                  <td className="flex items-center gap-3 px-6 py-3">
                    <img
                      src={p.garment_asset?.resolved_thumbnail || "/garments/heather-grey-heavyweight-tee.png"}
                      alt={p.name}
                      className="h-10 w-8 object-contain"
                    />
                    <span className="font-medium text-obsidian">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 capitalize">{p.category_detail?.name}</td>
                  <td className="px-4 py-3 capitalize">{p.gender}</td>
                  <td className="px-4 py-3">${Number(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-6 py-3 text-right">
                    <Link
                      to={`/fitting-room?product=${p.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-obsidian px-3 py-1 text-[10px] uppercase tracking-wider text-white"
                    >
                      <Camera className="h-3 w-3" /> Try On
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

