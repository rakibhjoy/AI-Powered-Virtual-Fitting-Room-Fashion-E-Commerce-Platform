import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CartProvider, useCart } from "../src/context/CartContext";
import { FALLBACK_PRODUCTS } from "../src/data/fallbackCatalog";

// Force offline local-cart path in unit test
vi.mock("../src/api/services", () => ({
  fetchCart: vi.fn().mockRejectedValue(new Error("offline")),
  addCartItem: vi.fn().mockRejectedValue(new Error("offline")),
  updateCartItemQty: vi.fn().mockRejectedValue(new Error("offline")),
  removeCartItem: vi.fn().mockRejectedValue(new Error("offline")),
}));

const CartHarness: React.FC = () => {
  const { cart, addToCart, updateQuantity, removeItem } = useCart();
  return (
    <div>
      <span data-testid="total-items">{cart.total_items}</span>
      <span data-testid="subtotal">{cart.subtotal}</span>
      <button type="button" onClick={() => addToCart(FALLBACK_PRODUCTS[0], "M", "Obsidian", 1)}>
        Add Tee
      </button>
      {cart.items.map((item) => (
        <div key={item.id}>
          <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
            Inc
          </button>
          <button type="button" onClick={() => removeItem(item.id)}>
            Remove
          </button>
        </div>
      ))}
    </div>
  );
};

describe("CartContext calculations", () => {
  it("adds items, updates quantity, recalculates subtotal, and removes items", async () => {
    localStorage.clear();
    render(
      <MemoryRouter>
        <CartProvider>
          <CartHarness />
        </CartProvider>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Add Tee"));
    await waitFor(() => {
      expect(screen.getByTestId("total-items")).toHaveTextContent("1");
      expect(screen.getByTestId("subtotal")).toHaveTextContent("78.00");
    });

    fireEvent.click(screen.getByText("Inc"));
    await waitFor(() => {
      expect(screen.getByTestId("total-items")).toHaveTextContent("2");
      expect(screen.getByTestId("subtotal")).toHaveTextContent("156.00");
    });

    fireEvent.click(screen.getByText("Remove"));
    await waitFor(() => {
      expect(screen.getByTestId("total-items")).toHaveTextContent("0");
      expect(screen.getByTestId("subtotal")).toHaveTextContent("0.00");
    });
  });
});

