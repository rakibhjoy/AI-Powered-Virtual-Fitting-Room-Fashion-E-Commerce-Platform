import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { fetchCategories, fetchProducts } from "../api/services";
import { ProductCard } from "../components/products/ProductCard";
import { Category, Product } from "../types";

export const ProductListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const gender = searchParams.get("gender") || "";
  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const ordering = searchParams.get("ordering") || "-created_at";
  const maxPrice = searchParams.get("max_price") || "";

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchProducts({
      gender: gender || undefined,
      category: category || undefined,
      search: search || undefined,
      ordering: ordering || undefined,
      max_price: maxPrice || undefined,
    })
      .then(setProducts)
      .catch(() => setError("Could not load products. Please try again."))
      .finally(() => setLoading(false));
  }, [gender, category, search, ordering, maxPrice]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("search", searchInput.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-stonewarm pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">ATELIER V Catalog</p>
          <h1 className="mt-1 font-serif text-4xl text-obsidian capitalize">
            {gender ? `${gender}'s Collection` : "All Collections"}
          </h1>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search garments..."
              className="w-56 rounded-full border border-neutral-300 bg-white py-2 pl-10 pr-4 text-xs text-obsidian focus:border-obsidian focus:outline-none"
            />
          </form>

          <select
            value={ordering}
            onChange={(e) => updateParam("ordering", e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs text-obsidian focus:border-obsidian focus:outline-none"
          >
            <option value="-created_at">Newest</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-neutral-500">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Filters:
        </span>

        {["", "women", "men"].map((g) => (
          <button
            key={g || "all"}
            type="button"
            onClick={() => updateParam("gender", g)}
            className={`rounded-full px-3.5 py-1.5 text-xs uppercase tracking-wider transition ${
              gender === g
                ? "bg-obsidian text-white"
                : "border border-neutral-300 bg-white text-neutral-700 hover:border-obsidian"
            }`}
          >
            {g || "All Genders"}
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-stonewarm" />

        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => updateParam("category", category === cat.slug ? "" : cat.slug)}
            className={`rounded-full px-3.5 py-1.5 text-xs transition ${
              category === cat.slug
                ? "bg-obsidian text-white"
                : "border border-neutral-300 bg-white text-neutral-700 hover:border-obsidian"
            }`}
          >
            {cat.name}
          </button>
        ))}

        <select
          value={maxPrice}
          onChange={(e) => updateParam("max_price", e.target.value)}
          aria-label="Filter by maximum price"
          className="ml-auto rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs text-obsidian"
        >
          <option value="">Any Price</option>
          <option value="100">Under $100</option>
          <option value="200">Under $200</option>
          <option value="350">Under $350</option>
        </select>

        {(gender || category || search || maxPrice) && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-neutral-500 hover:text-obsidian"
          >
            <X className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="aspect-[4/5] animate-pulse rounded-lg bg-stonewarm" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-12 rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-stonewarm bg-white p-14 text-center">
          <p className="font-serif text-2xl text-obsidian">No garments match your filters</p>
          <p className="mt-2 text-xs text-neutral-500">Try clearing your search or selecting another category.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 rounded-full bg-obsidian px-6 py-2.5 text-xs uppercase tracking-widest text-white"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

