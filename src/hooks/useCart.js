import { useCallback, useEffect, useMemo, useState } from "react";

export default function useCart() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem("cart", JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const addToCart = useCallback((d, qty = 1) => {
    setItems((list) => {
      const i = list.findIndex((x) => x.id === d.id);
      if (i >= 0) return list.map((x, k) => (k === i ? { ...x, qty: x.qty + qty } : x));
      return [...list, { id: d.id, name: d.name, price: d.price, img: d.img, qty }];
    });
  }, []);

  const changeQty = useCallback((id, delta) => {
    setItems((l) => l.map((x) => (x.id === id ? { ...x, qty: Math.max(1, x.qty + delta) } : x)));
  }, []);

  const removeItem = useCallback((id) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const count = useMemo(() => items.reduce((a, b) => a + b.qty, 0), [items]);
  const total = useMemo(() => items.reduce((a, b) => a + b.qty * b.price, 0), [items]);

  return { items, addToCart, changeQty, removeItem, clearCart, count, total };
}