import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, MenuItem } from "@/types";
import { STORAGE_KEYS, storage } from "@/utils/storage";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: MenuItem, quantity?: number) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clear: () => void;
  isInCart: (menuItemId: string) => boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(storage.get<CartItem[]>(STORAGE_KEYS.cart, []));
  }, []);

  useEffect(() => {
    storage.set(STORAGE_KEYS.cart, items);
  }, [items]);

  const addItem = useCallback((item: MenuItem, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.menuItem.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.menuItem.id === item.id
            ? { ...p, quantity: Math.min(p.quantity + quantity, 20) }
            : p,
        );
      }
      return [...prev, { menuItem: item, quantity: Math.min(quantity, 20) }];
    });
  }, []);

  const updateQuantity = useCallback((menuItemId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((p) =>
          p.menuItem.id === menuItemId
            ? { ...p, quantity: Math.max(0, Math.min(quantity, 20)) }
            : p,
        )
        .filter((p) => p.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((menuItemId: string) => {
    setItems((prev) => prev.filter((p) => p.menuItem.id !== menuItemId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const isInCart = useCallback(
    (menuItemId: string) => items.some((i) => i.menuItem.id === menuItemId),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0),
    [items],
  );
  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      isInCart,
    }),
    [items, itemCount, subtotal, addItem, updateQuantity, removeItem, clear, isInCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
