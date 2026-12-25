import { createSlice } from "@reduxjs/toolkit";

// Cart is persisted in localStorage so it survives refreshes and
// stays consistent across tabs on the same subdomain.
const CART_KEY = "shop_cart";
const itemColor = (item) => item.color || item.variant?.color || item.product?.color || "";
const matchesItem = (item, selection) => item.productId === selection.productId && item.size === selection.size && itemColor(item) === itemColor(selection);
const maxQuantity = (item) => item.product?.trackInventory === true ? Math.max(0, Number(item.product.availableStock) || 0) : 100;

const loadCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
};

const saveCart = (items) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("cart_updated", { detail: items }));
  } catch {}
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: loadCart(),
  },
  reducers: {
    addToCart: (state, action) => {
      const { quantity = 1 } = action.payload;
      if (!Number.isSafeInteger(quantity) || quantity < 1) return;
      const limit = maxQuantity(action.payload);
      if (limit < 1) return;
      const existing = state.items.find((i) => matchesItem(i, action.payload));
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, limit);
      } else {
        const cappedQuantity = Math.min(quantity, limit);
        if (cappedQuantity > 0) state.items.push({ ...action.payload, quantity: cappedQuantity });
      }
      saveCart(state.items);
    },
    updateQuantity: (state, action) => {
      const { quantity } = action.payload;
      const item = state.items.find((i) => matchesItem(i, action.payload));
      if (item && Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= maxQuantity(item)) {
        item.quantity = quantity;
        saveCart(state.items);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (i) => !matchesItem(i, action.payload)
      );
      saveCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCart(state.items);
    },
    setCart: (state, action) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      saveCart(state.items);
    },
    updateSize: (state, action) => {
      const { productId, oldSize, newSize } = action.payload;
      const item = state.items.find(
        (i) => i.productId === productId && i.size === oldSize
      );
      if (item) {
        const existing = state.items.find(
          (i) => i.productId === productId && i.size === newSize && i !== item
        );
        if (existing) {
          existing.quantity += item.quantity;
          state.items = state.items.filter((i) => i !== item);
        } else {
          item.size = newSize;
        }
        saveCart(state.items);
      }
    },
    updateColor: (state, action) => {
      const { productId, size, newColor } = action.payload;
      const item = state.items.find(
        (i) => i.productId === productId && i.size === size
      );
      if (item) {
        if (!item.variant) item.variant = {};
        item.variant.color = newColor;
        item.color = newColor;
        if (item.product) {
          item.product.color = newColor;
        }
        saveCart(state.items);
      }
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  setCart,
  updateSize,
  updateColor,
} = cartSlice.actions;
export default cartSlice.reducer;
