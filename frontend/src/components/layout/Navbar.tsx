import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Camera, LayoutDashboard, Menu, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Keep Virtual Fitting Room distraction-free (it renders its own minimal overlay header)
  if (location.pathname === "/fitting-room") {
    return null;
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs uppercase tracking-[0.18em] transition-colors ${
      isActive ? "text-obsidian font-semibold" : "text-neutral-600 hover:text-obsidian"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stonewarm/80 bg-alabaster/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/products?gender=women" className={navLinkClass}>
            Women
          </NavLink>
          <NavLink to="/products?gender=men" className={navLinkClass}>
            Men
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Collection
          </NavLink>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="p-2 text-obsidian md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Brand Wordmark */}
        <Link
          to="/"
          className="font-serif text-2xl font-medium tracking-[0.26em] text-obsidian transition-opacity hover:opacity-80"
        >
          ATELIER V
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/fitting-room"
            className="hidden items-center gap-2 rounded-full bg-obsidian px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:bg-neutral-800 sm:inline-flex"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Fitting Room</span>
          </Link>

          <Link
            to="/dashboard"
            className="hidden text-neutral-600 transition hover:text-obsidian lg:inline-flex"
            title="Product Dashboard"
          >
            <LayoutDashboard className="h-4 w-4" />
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-xs text-neutral-600">{user.first_name || user.username}</span>
              <button
                type="button"
                onClick={logout}
                className="text-xs uppercase tracking-wider text-neutral-500 underline hover:text-obsidian"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="text-neutral-700 transition hover:text-obsidian"
              aria-label="Sign in"
            >
              <User className="h-4 w-4" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex items-center gap-1.5 text-obsidian transition hover:opacity-75"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cart.total_items > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-obsidian px-1 text-[10px] font-semibold text-white">
                {cart.total_items}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stonewarm bg-alabaster px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link to="/products?gender=women" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest">
              Women
            </Link>
            <Link to="/products?gender=men" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest">
              Men
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest">
              All Collection
            </Link>
            <Link
              to="/fitting-room"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-xs font-medium uppercase tracking-widest text-white"
            >
              <Camera className="h-4 w-4" />
              Live Fitting Room
            </Link>
            <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest text-neutral-600">
              Product Dashboard
            </Link>
            <Link to="/auth" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-widest text-neutral-600">
              {user ? `Signed in as ${user.email}` : "Sign In / Register"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

