import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Camera, Check, ShoppingBag } from "lucide-react";
import { fetchProductById } from "../api/services";
import { useCart } from "../context/CartContext";
import { Product } from "../types";

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [selectedColor, setSelectedColor] = useState<string>("Default");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchProductById(Number(id))
      .then((p) => {
        setProduct(p);
        if (p.available_sizes?.length) setSelectedSize(p.available_sizes[0]);
        if (p.available_colors?.length) setSelectedColor(p.available_colors[0].name);
      })
      .catch(() => setError("Product could not be found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 md:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-stonewarm" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-stonewarm" />
          <div className="h-5 w-1/4 animate-pulse rounded bg-stonewarm" />
          <div className="h-28 w-full animate-pulse rounded bg-stonewarm" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="font-serif text-3xl text-obsidian">{error || "Product not found"}</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-obsidian px-6 py-2.5 text-xs uppercase tracking-widest text-white"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  const imageUrl =
    product.garment_asset?.resolved_front_image ||
    product.garment_asset?.resolved_transparent_image ||
    "/garments/heather-grey-heavyweight-tee.png";

  const handleAdd = async () => {
    await addToCart(product, selectedSize, selectedColor, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-neutral-500 hover:text-obsidian"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Garment Studio Showcase */}
        <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-[#F1EFEA] p-10 lg:col-span-7">
          <img
            src={imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain drop-shadow-xl"
          />
        </div>

        {/* Details & Actions */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">
            {product.brand} · {product.gender} · {product.category_detail?.name}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-obsidian">{product.name}</h1>
          <p className="mt-3 text-xl font-medium text-obsidian">${Number(product.price).toFixed(2)}</p>

          <p className="mt-5 text-sm leading-relaxed text-neutral-600">{product.description}</p>

          {/* Stock badge */}
          <div className="mt-5 flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${product.stock > 0 ? "bg-emerald-500" : "bg-red-500"}`}
            />
            <span className="text-neutral-600">
              {product.stock > 0 ? `In Stock (${product.stock} units available)` : "Out of Stock"}
            </span>
          </div>

          {/* Color Selector */}
          {product.available_colors?.length > 0 && (
            <div className="mt-7">
              <p className="text-xs font-medium uppercase tracking-widest text-neutral-700">
                Color: <span className="text-obsidian">{selectedColor}</span>
              </p>
              <div className="mt-3 flex items-center gap-3">
                {product.available_colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`h-8 w-8 rounded-full border-2 transition ${
                      selectedColor === c.name ? "border-obsidian scale-110" : "border-neutral-300"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.available_sizes?.length > 0 && (
            <div className="mt-7">
              <p className="text-xs font-medium uppercase tracking-widest text-neutral-700">Size</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.available_sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[48px] rounded-full border px-4 py-2 text-xs font-medium transition ${
                      selectedSize === sz
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-neutral-300 bg-white text-obsidian hover:border-obsidian"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Primary CTAs */}
          <div className="mt-9 flex flex-col gap-3">
            <Link
              to={`/fitting-room?product=${product.id}`}
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-obsidian py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
            >
              <Camera className="h-4 w-4" />
              Try It On Live
            </Link>

            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-obsidian bg-white py-4 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition hover:bg-neutral-100 disabled:opacity-40"
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              {added ? "Added to Bag" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

