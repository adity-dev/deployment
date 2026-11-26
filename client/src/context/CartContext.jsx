import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [cartNotice, setCartNotice] = useState(null);
  const noticeTimeout = useRef(null);
  useEffect(() => {
    if (user) api("/cart").then(setCart).catch(() => setCart(null));
    else setCart(null);
  }, [user]);
  useEffect(() => () => clearTimeout(noticeTimeout.current), []);
  async function refresh() { const value = await api("/cart"); setCart(value); return value; }
  async function addItem(productId, quantity = 1, productName = "Item") {
    const value = await api("/cart/items", { method: "POST", body: { productId, quantity } });
    setCart(value);
    setCartNotice({ productId, message: `${productName} added to cart` });
    clearTimeout(noticeTimeout.current);
    noticeTimeout.current = setTimeout(() => setCartNotice(null), 3000);
    return value;
  }
  async function updateItem(itemId, quantity) {
    const value = await api(`/cart/items/${itemId}`, { method: "PATCH", body: { quantity } });
    setCart(value); return value;
  }
  async function removeItem(itemId) {
    const value = await api(`/cart/items/${itemId}`, { method: "DELETE" });
    setCart(value); return value;
  }
  const count = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  return <CartContext.Provider value={{ cart, count, cartNotice, refresh, addItem, updateItem, removeItem }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
