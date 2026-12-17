import React from "react";
import { Link } from "react-router-dom";
import { Camera } from "lucide-react";
import { Product } from "../../types";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const imageUrl =
    product.garment_asset?.resolved_front_image ||
    product.garment_asset?.resolved_transparent_image ||
    "/garments/heather-grey-heavyweight-tee.png";

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#F1EFEA] p-6 transition-colors group-hover:bg-[#EAE7E0]">
        <Link to={`/products/${product.id}`} className="flex h-full w-full items-center justify-center">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_new_arrival && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-obsidian backdrop-blur-sm">
              New
            </span>
          )}
        </div>

        {/* Direct Live Try-On CTA */}
        <Link
          to={`/fitting-room?product=${product.id}`}
          className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded-full bg-obsidian/90 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white opacity-95 shadow-lg backdrop-blur-sm transition hover:bg-obsidian md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Try It On</span>
        </Link>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">
            {product.brand} · {product.gender}
          </p>
          <Link
            to={`/products/${product.id}`}
            className="mt-0.5 block text-sm font-medium text-obsidian hover:underline"
          >
            {product.name}
          </Link>
        </div>
        <p className="text-sm font-medium text-obsidian">${Number(product.price).toFixed(0)}</p>
      </div>

      {/* Color swatches */}
      {product.available_colors && product.available_colors.length > 0 && (
        <div className="mt-2 flex items-center gap-1.5">
          {product.available_colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-3 w-3 rounded-full border border-neutral-300"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      )}
    </article>
  );
};

