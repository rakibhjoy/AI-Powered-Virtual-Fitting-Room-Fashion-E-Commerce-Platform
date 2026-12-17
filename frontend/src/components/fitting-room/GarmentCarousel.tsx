import React from "react";
import { Check } from "lucide-react";
import { Product } from "../../types";

export const CAROUSEL_FILTERS = [
  { key: "all", label: "All" },
  { key: "men", label: "Men" },
  { key: "women", label: "Women" },
  { key: "tshirts", label: "T-Shirts" },
  { key: "shirts", label: "Shirts" },
  { key: "dresses", label: "Dresses" },
  { key: "trousers", label: "Trousers" },
  { key: "jackets", label: "Jackets" },
  { key: "hoodies", label: "Hoodies" },
] as const;

export type CarouselFilterKey = (typeof CAROUSEL_FILTERS)[number]["key"];

interface GarmentCarouselProps {
  products: Product[];
  selectedProduct: Product | null;
  activeFilter: CarouselFilterKey;
  onFilterChange: (filter: CarouselFilterKey) => void;
  onSelectProduct: (product: Product) => void;
}

export const GarmentCarousel: React.FC<GarmentCarouselProps> = ({
  products,
  selectedProduct,
  activeFilter,
  onFilterChange,
  onSelectProduct,
}) => {
  const filtered = products.filter((p) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "men" || activeFilter === "women") return p.gender === activeFilter;
    return p.garment_asset?.garment_category === activeFilter || p.category_detail?.slug === activeFilter;
  });

  return (
    <div className="border-t border-white/10 bg-[#0D0D0F]/95 px-4 pb-3 pt-2.5 backdrop-blur-md">
      {/* Category Pills */}
      <div className="carousel-scroll flex items-center gap-1.5 overflow-x-auto pb-2">
        {CAROUSEL_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => onFilterChange(f.key)}
            className={`flex-shrink-0 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide transition ${
              activeFilter === f.key
                ? "bg-white text-obsidian"
                : "bg-white/10 text-neutral-300 hover:bg-white/20"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Horizontal Clothing Cards */}
      <div
        className="carousel-scroll flex gap-3 overflow-x-auto pb-1 pt-1"
        role="listbox"
        aria-label="Virtual try-on garment carousel"
      >
        {filtered.length === 0 ? (
          <p className="py-6 text-xs text-neutral-400">No garments in this category.</p>
        ) : (
          filtered.map((product) => {
            const isSelected = selectedProduct?.id === product.id;
            const thumb =
              product.garment_asset?.resolved_thumbnail ||
              product.garment_asset?.resolved_transparent_image ||
              "/garments/heather-grey-heavyweight-tee.png";

            return (
              <button
                key={product.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectProduct(product)}
                className={`group relative flex w-36 flex-shrink-0 flex-col rounded-xl border p-2 text-left transition sm:w-40 ${
                  isSelected
                    ? "border-white bg-white/15 ring-1 ring-white"
                    : "border-white/10 bg-white/5 hover:border-white/35 hover:bg-white/10"
                }`}
              >
                {isSelected && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-obsidian">
                    <Check className="h-3 w-3" />
                  </span>
                )}

                <div className="flex h-20 w-full items-center justify-center rounded-lg bg-white/95 p-1.5">
                  <img
                    src={thumb}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                  />
                </div>

                <p className="mt-2 truncate text-xs font-medium text-white">{product.name}</p>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-[11px] text-neutral-300">${Number(product.price).toFixed(0)}</span>
                  <div className="flex items-center gap-1">
                    {(product.available_colors || []).slice(0, 3).map((c) => (
                      <span
                        key={c.name}
                        className="h-2.5 w-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

