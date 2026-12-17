import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeItem } = useCart();

  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 12;
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = subtotal + shipping + tax;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-neutral-300" />
        <h1 className="mt-5 font-serif text-4xl text-obsidian">Your Shopping Bag is Empty</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Explore the collection or try on garments live in the virtual fitting room.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/fitting-room"
            className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white"
          >
            Virtual Fitting Room
          </Link>
          <Link
            to="/products"
            className="rounded-full border border-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-obsidian"
          >
            Browse Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-serif text-4xl text-obsidian">Shopping Bag</h1>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="divide-y divide-stonewarm border-y border-stonewarm lg:col-span-8">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-6 py-6">
              <div className="h-32 w-24 flex-shrink-0 rounded-lg bg-[#F1EFEA] p-3">
                <img
                  src={item.product_detail?.garment_asset?.resolved_thumbnail || "/garments/heather-grey-heavyweight-tee.png"}
                  alt={item.product_detail?.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link
                      to={`/products/${item.product}`}
                      className="text-base font-medium text-obsidian hover:underline"
                    >
                      {item.product_detail?.name}
                    </Link>
                    <p className="mt-1 text-xs text-neutral-500">
                      Size: {item.size} · Color: {item.color}
                    </p>
                  </div>
                  <p className="text-base font-medium text-obsidian">${Number(item.line_total).toFixed(2)}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1.5 text-neutral-600 hover:text-obsidian"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-xs font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1.5 text-neutral-600 hover:text-obsidian"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-stonewarm bg-white p-7 lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">Order Summary</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Subtotal</dt>
              <dd className="font-medium text-obsidian">${subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Shipping</dt>
              <dd className="font-medium text-obsidian">
                {shipping === 0 ? "Complimentary" : `$${shipping.toFixed(2)}`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Estimated Tax (8%)</dt>
              <dd className="font-medium text-obsidian">${tax.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between border-t border-stonewarm pt-3 text-base font-semibold text-obsidian">
              <dt>Total</dt>
              <dd>${total.toFixed(2)}</dd>
            </div>
          </dl>

          <Link
            to="/checkout"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-obsidian py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-neutral-800"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
};

