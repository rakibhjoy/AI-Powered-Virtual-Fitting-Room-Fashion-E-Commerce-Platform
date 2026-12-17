import React from "react";
import { Link, useLocation } from "react-router-dom";

export const Footer: React.FC = () => {
  const location = useLocation();
  if (location.pathname === "/fitting-room") {
    return null;
  }

  return (
    <footer className="border-t border-stonewarm bg-obsidian text-neutral-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-4">
        <div>
          <p className="font-serif text-2xl tracking-[0.25em] text-white">ATELIER V</p>
          <p className="mt-4 text-xs leading-relaxed text-neutral-400">
            Architectural luxury fashion paired with real-time browser computer vision. Try garments live before you buy — camera frames are processed locally on your device.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Collections</h4>
          <ul className="mt-4 space-y-2.5 text-xs text-neutral-400">
            <li><Link to="/products?gender=women" className="hover:text-white">Women&apos;s Ready-to-Wear</Link></li>
            <li><Link to="/products?gender=men" className="hover:text-white">Men&apos;s Ready-to-Wear</Link></li>
            <li><Link to="/products?category=dresses" className="hover:text-white">Dresses</Link></li>
            <li><Link to="/products?category=jackets" className="hover:text-white">Outerwear &amp; Blazers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Experience</h4>
          <ul className="mt-4 space-y-2.5 text-xs text-neutral-400">
            <li><Link to="/fitting-room" className="hover:text-white">Live Virtual Fitting Room</Link></li>
            <li><Link to="/cart" className="hover:text-white">Shopping Bag</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">Catalog Studio Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Privacy First</h4>
          <p className="mt-4 text-xs leading-relaxed text-neutral-400">
            Camera access is requested only when you start the fitting room. Live pose tracking runs locally in WebAssembly/WebGL; footage is never recorded or stored.
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-800 py-5 text-center text-[11px] tracking-wider text-neutral-500">
        © {new Date().getFullYear()} ATELIER V. All rights reserved.
      </div>
    </footer>
  );
};

