import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { addCartItem, fetchCart, removeCartItem, updateCartItemQty } from "../api/services";
import { Cart, CartItem, Product } from "../types";

interface CartContextValue {
  cart: Cart;
  loading: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearLocalCart: () => void;
  refreshCart: () => Promise<void>;
}

const EMPTY_CART: Cart = { items: [], subtotal: "0.00", total_items: 0 };

const CartContext = createContext<CartContextValue | undefined>(undefined);

function computeLocalCart(items: CartItem[]): Cart {
  const subtotal = items.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0);
  const total_items = items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    items: items.map((i) => ({
      ...i,
      line_total: (Number(i.unit_price) * i.quantity).toFixed(2),
    })),
    subtotal: subtotal.toFixed(2),
    total_items,
  };
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      const serverCart = await fetchCart();
      setCart(serverCart);
    } catch {
      const saved = localStorage.getItem("atelier_v_local_cart");
      if (saved) {
        try {
          setCart(JSON.parse(saved));
        } catch {
          setCart(EMPTY_CART);
        }
      }
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const persistLocal = (next: Cart) => {
    setCart(next);
    localStorage.setItem("atelier_v_local_cart", JSON.stringify(next));
  };

  const addToCart = async (product: Product, size: string, color: string, quantity = 1) => {
    setLoading(true);
    try {
      const variant = product.variants?.find(
        (v) => v.size.toLowerCase() === size.toLowerCase() && v.color.toLowerCase() === color.toLowerCase()
      );
      const updated = await addCartItem({
        product_id: product.id,
        variant_id: variant?.id ?? null,
        size,
        color,
        quantity,
      });
      setCart(updated);
      setDrawerOpen(true);
    } catch {
      // Offline / local fallback
      const existingIdx = cart.items.findIndex(
        (i) => i.product === product.id && i.size === size && i.color === color
      );
      const nextItems = [...cart.items];
      if (existingIdx >= 0) {
        nextItems[existingIdx] = {
          ...nextItems[existingIdx],
          quantity: nextItems[existingIdx].quantity + quantity,
        };
      } else {
        nextItems.push({
          id: Date.now(),
          product: product.id,
          product_detail: product,
          size,
          color,
          quantity,
          unit_price: product.price,
          line_total: (Number(product.price) * quantity).toFixed(2),
        });
      }
      persistLocal(computeLocalCart(nextItems));
      setDrawerOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      const updated = await updateCartItemQty(itemId, quantity);
      setCart(updated);
    } catch {
      const nextItems =
        quantity <= 0
          ? cart.items.filter((i) => i.id !== itemId)
          : cart.items.map((i) => (i.id === itemId ? { ...i, quantity } : i));
      persistLocal(computeLocalCart(nextItems));
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      const updated = await removeCartItem(itemId);
      setCart(updated);
    } catch {
      persistLocal(computeLocalCart(cart.items.filter((i) => i.id !== itemId)));
    }
  };

  const clearLocalCart = () => {
    persistLocal(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearLocalCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

