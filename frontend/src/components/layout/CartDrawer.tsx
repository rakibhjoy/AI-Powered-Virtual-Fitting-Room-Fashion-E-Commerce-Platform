import React from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../../context/CartContext";

export const CartDrawer: React.FC = () => {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-alabaster shadow-2xl">
        <div className="flex items-center justify-between border-b border-stonewarm px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-obsidian" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">
              Shopping Bag ({cart.total_items})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-1 text-neutral-500 hover:text-obsidian"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-neutral-300" />
              <p className="mt-4 font-serif text-xl text-obsidian">Your bag is empty</p>
              <p className="mt-1 text-xs text-neutral-500">
                Try on garments live in the Virtual Fitting Room or browse the collection.
              </p>
              <Link
                to="/fitting-room"
                onClick={() => setDrawerOpen(false)}
                className="mt-6 rounded-full bg-obsidian px-6 py-2.5 text-xs uppercase tracking-widest text-white"
              >
                Open Fitting Room
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stonewarm">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded bg-stonewarm/50 p-2">
                    <img
                      src={item.product_detail?.garment_asset?.resolved_thumbnail || "/garments/heather-grey-heavyweight-tee.png"}
                      alt={item.product_detail?.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-obsidian">{item.product_detail?.name}</p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          Size: {item.size} · {item.color}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-neutral-400 hover:text-red-600"
                        aria-label={`Remove ${item.product_detail?.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-neutral-300">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2.5 py-1 text-neutral-600 hover:text-obsidian"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2.5 py-1 text-neutral-600 hover:text-obsidian"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-obsidian">${Number(item.line_total).toFixed(2)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-stonewarm bg-white px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold text-obsidian">${Number(cart.subtotal).toFixed(2)}</span>
            </div>
            <p className="mt-1 text-[11px] text-neutral-400">
              Complimentary shipping on orders over $150.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full border border-obsidian py-2.5 text-center text-xs font-medium uppercase tracking-widest text-obsidian transition hover:bg-neutral-100"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-obsidian py-2.5 text-center text-xs font-medium uppercase tracking-widest text-white transition hover:bg-neutral-800"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

