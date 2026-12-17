import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, CreditCard, Lock, Truck } from "lucide-react";
import { createOrder } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { OrderResponse } from "../types";

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { cart, clearLocalCart, refreshCart } = useCart();

  const [customerName, setCustomerName] = useState(
    user ? `${user.first_name} ${user.last_name}`.trim() || user.username : ""
  );
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");
  const [shippingCountry, setShippingCountry] = useState("United States");
  const [paymentProvider, setPaymentProvider] = useState<"stripe_intent" | "cod">("stripe_intent");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null);

  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 12;
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = subtotal + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim() || !shippingCity.trim() || !shippingPostalCode.trim()) {
      setError("Please complete all required customer and delivery address fields.");
      return;
    }

    if (cart.items.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        shipping_address: shippingAddress.trim(),
        shipping_city: shippingCity.trim(),
        shipping_postal_code: shippingPostalCode.trim(),
        shipping_country: shippingCountry.trim(),
        payment_provider: paymentProvider,
        items: cart.items.map((item) => ({
          product_id: item.product,
          variant_id: item.variant ?? null,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
      });
      setConfirmedOrder(order);
      clearLocalCart();
      await refreshCart();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to place order. Ensure the backend API is running.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <p className="mt-4 text-xs uppercase tracking-[0.22em] text-neutral-500">Order Confirmed</p>
        <h1 className="mt-2 font-serif text-4xl text-obsidian">{confirmedOrder.order_number}</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Thank you, {confirmedOrder.customer_name}. A confirmation has been prepared for{" "}
          <span className="font-medium text-obsidian">{confirmedOrder.customer_email}</span>.
        </p>

        <div className="mt-8 rounded-2xl border border-stonewarm bg-white p-6 text-left text-sm">
          <div className="flex justify-between py-1.5">
            <span className="text-neutral-500">Payment Reference</span>
            <span className="font-mono text-xs text-obsidian">{confirmedOrder.payment_reference}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-neutral-500">Status</span>
            <span className="capitalize font-medium text-obsidian">{confirmedOrder.status}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-stonewarm pt-3 font-semibold text-obsidian">
            <span>Total Paid</span>
            <span>${Number(confirmedOrder.total).toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/fitting-room"
            className="rounded-full bg-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-white"
          >
            Back to Fitting Room
          </Link>
          <Link
            to="/products"
            className="rounded-full border border-obsidian px-6 py-3 text-xs font-medium uppercase tracking-widest text-obsidian"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-serif text-4xl text-obsidian">Checkout</h1>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Customer Details */}
          <section className="rounded-2xl border border-stonewarm bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">
              1. Customer Information
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-600">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600">Phone</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-2xl border border-stonewarm bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">
              2. Delivery Address
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-600">Street Address *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600">City *</label>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600">Postal Code *</label>
                <input
                  type="text"
                  required
                  value={shippingPostalCode}
                  onChange={(e) => setShippingPostalCode(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-neutral-600">Country</label>
                <input
                  type="text"
                  value={shippingCountry}
                  onChange={(e) => setShippingCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Payment Architecture */}
          <section className="rounded-2xl border border-stonewarm bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">
              3. Payment Method
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentProvider("stripe_intent")}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentProvider === "stripe_intent"
                    ? "border-obsidian bg-alabaster"
                    : "border-neutral-200 hover:border-neutral-400"
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 text-obsidian" />
                <div>
                  <p className="text-sm font-medium text-obsidian">Card (Stripe PaymentIntent)</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Tokenized PaymentIntent architecture ready for Stripe Elements.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentProvider("cod")}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentProvider === "cod"
                    ? "border-obsidian bg-alabaster"
                    : "border-neutral-200 hover:border-neutral-400"
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 text-obsidian" />
                <div>
                  <p className="text-sm font-medium text-obsidian">Cash on Delivery</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Pay upon insured courier delivery.
                  </p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="h-fit rounded-2xl border border-stonewarm bg-white p-7 lg:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-obsidian">Order Summary</h2>
          <ul className="mt-5 divide-y divide-stonewarm">
            {cart.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-obsidian">{item.product_detail?.name}</p>
                  <p className="text-xs text-neutral-500">
                    {item.size} · {item.color} × {item.quantity}
                  </p>
                </div>
                <p className="font-medium text-obsidian">${Number(item.line_total).toFixed(2)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-stonewarm pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Subtotal</dt>
              <dd>${subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Shipping</dt>
              <dd>{shipping === 0 ? "Complimentary" : `$${shipping.toFixed(2)}`}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Estimated Tax</dt>
              <dd>${tax.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between border-t border-stonewarm pt-3 text-base font-semibold text-obsidian">
              <dt>Total</dt>
              <dd>${total.toFixed(2)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting || cart.items.length === 0}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-obsidian py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            <Lock className="h-3.5 w-3.5" />
            {submitting ? "Processing Order..." : `Place Order · $${total.toFixed(2)}`}
          </button>
        </aside>
      </form>
    </div>
  );
};

