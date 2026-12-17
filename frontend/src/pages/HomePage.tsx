import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Camera, ShieldCheck, Sparkles, Layers } from "lucide-react";
import { fetchProducts } from "../api/services";
import { ProductCard } from "../components/products/ProductCard";
import { Product } from "../types";

export const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchProducts({ featured: true }), fetchProducts({ new_arrival: true })])
      .then(([feat, arrivals]) => {
        setFeatured(feat.slice(0, 4));
        setNewArrivals(arrivals.slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-alabaster">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] uppercase tracking-[0.22em] text-neutral-300">
              <Sparkles className="h-3.5 w-3.5" />
              Real-Time Live Virtual Fitting Room
            </p>
            <h1 className="mt-6 font-serif text-5xl font-normal leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Wear the collection <br />
              <span className="italic text-neutral-300">before it arrives.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              Step in front of your camera and experience instant pose-tracked virtual try-on across
              our men&apos;s and women&apos;s collections. Switch outfits live without interrupting your camera.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/fitting-room"
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-neutral-200"
              >
                <Camera className="h-4 w-4" />
                Launch Live Fitting Room
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition hover:border-white"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Visual Showcase Grid */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <img
                src="/garments/charcoal-tailored-wool-blazer.png"
                alt="Charcoal Tailored Wool Blazer"
                className="mx-auto h-52 object-contain drop-shadow-2xl"
              />
              <p className="mt-3 text-center text-[11px] uppercase tracking-widest text-neutral-300">
                Men&apos;s Tailoring
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <img
                src="/garments/rosewood-mulberry-silk-midi-dress.png"
                alt="Rosewood Mulberry Silk Midi Dress"
                className="mx-auto h-52 object-contain drop-shadow-2xl"
              />
              <p className="mt-3 text-center text-[11px] uppercase tracking-widest text-neutral-300">
                Women&apos;s Evening
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Men & Women Category Split */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            to="/products?gender=women"
            className="group relative flex h-80 items-end overflow-hidden rounded-2xl bg-[#EAE6DF] p-8 transition hover:bg-[#E2DDD4]"
          >
            <img
              src="/garments/silver-champagne-pleated-dress.png"
              alt="Women's Collection"
              className="pointer-events-none absolute right-6 top-6 h-72 object-contain opacity-90 transition duration-500 group-hover:scale-105"
            />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-600">Season 04</p>
              <h2 className="mt-1 font-serif text-4xl text-obsidian">Women</h2>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-obsidian">
                Shop &amp; Try On <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/products?gender=men"
            className="group relative flex h-80 items-end overflow-hidden rounded-2xl bg-[#1C1C1E] p-8 text-white transition hover:bg-[#242427]"
          >
            <img
              src="/garments/milan-sky-oxford-shirt.png"
              alt="Men's Collection"
              className="pointer-events-none absolute right-6 top-6 h-72 object-contain opacity-90 transition duration-500 group-hover:scale-105"
            />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-400">Season 04</p>
              <h2 className="mt-1 font-serif text-4xl text-white">Men</h2>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-white">
                Shop &amp; Try On <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">Curated</p>
            <h2 className="mt-1 font-serif text-3xl text-obsidian sm:text-4xl">Featured Pieces</h2>
          </div>
          <Link
            to="/products"
            className="text-xs font-medium uppercase tracking-widest text-obsidian hover:underline"
          >
            View All
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] animate-pulse rounded-lg bg-stonewarm" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Virtual Fitting Room Feature Banner */}
      <section className="border-y border-stonewarm bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-20 md:grid-cols-3">
          <div>
            <Camera className="h-6 w-6 text-obsidian" />
            <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-obsidian">
              Live Body Tracking
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Powered by MediaPipe Pose Landmarker to continuously track shoulders, elbows, wrists,
              hips, and torso angle directly in your browser.
            </p>
          </div>
          <div>
            <Layers className="h-6 w-6 text-obsidian" />
            <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-obsidian">
              Instant Outfit Switching
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Browse T-shirts, shirts, dresses, trousers, jackets, and hoodies from the bottom
              carousel and swap garments seamlessly while your camera stays live.
            </p>
          </div>
          <div>
            <ShieldCheck className="h-6 w-6 text-obsidian" />
            <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-obsidian">
              Privacy by Design
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Real-time pose tracking runs locally on your device. Camera frames are never recorded,
              and optional AI server inference is only triggered on explicit request.
            </p>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500">Just Dropped</p>
            <h2 className="mt-1 font-serif text-3xl text-obsidian sm:text-4xl">New Arrivals</h2>
          </div>
          <Link
            to="/fitting-room"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-obsidian hover:underline"
          >
            <Camera className="h-3.5 w-3.5" />
            Try New Arrivals Live
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

