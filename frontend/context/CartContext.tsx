"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";

export type CartItem = {
  productId: number;
  name: string;
  price: number;
  qty: number;
  image: string;
};

type CartState = {
  branchSlug: string | null;
  branchName: string | null;
  items: CartItem[];
};

export type AddResult = "added" | "needs-confirm";

type CartContextValue = CartState & {
  /** False until the saved cart has been read from localStorage. */
  ready: boolean;
  count: number;
  total: number;
  /** Adds one unit. Returns "needs-confirm" if the cart holds another branch's items. */
  addProduct: (product: Product) => AddResult;
  /** Empties the cart, then adds the product (used after the user confirms a branch switch). */
  replaceWith: (product: Product) => void;
  setQty: (productId: number, qty: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "jim-pharmacy-cart-v2";
const MAX_QTY = 99;
const EMPTY: CartState = { branchSlug: null, branchName: null, items: [] };

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "number" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.qty === "number" &&
    typeof item.image === "string"
  );
}

function loadState(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<CartState> | null;
    if (!parsed || !Array.isArray(parsed.items)) return EMPTY;
    const items = parsed.items.filter(isCartItem);
    if (items.length === 0 || !parsed.branchSlug || !parsed.branchName) {
      return EMPTY;
    }
    return {
      branchSlug: parsed.branchSlug,
      branchName: parsed.branchName,
      items,
    };
  } catch {
    return EMPTY;
  }
}

function withProduct(prev: CartState, product: Product): CartState {
  const sameBranch = prev.branchSlug === product.branch_slug;
  const items = sameBranch ? prev.items : [];
  const existing = items.find((item) => item.productId === product.id);

  const nextItems = existing
  
    ? items.map((item) =>
        item.productId === product.id
          ? { ...item, qty: Math.min(MAX_QTY, item.qty + 1) }
          : item,
      )
    : [
        ...items,
        {
          productId: product.id,
          name: product.name,
          price: product.price_bdt,
          qty: 1,
          image: product.image_url,
        },
      ];

  return {
    branchSlug: product.branch_slug,
    branchName: product.branch_name,
    items: nextItems,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: the cart still works for this session */
    }
  }, [state, ready]);

  const addProduct = useCallback(
    (product: Product): AddResult => {
      if (state.items.length > 0 && state.branchSlug !== product.branch_slug) {
        return "needs-confirm";
      }
      setState((prev) => withProduct(prev, product));
      return "added";
    },
    [state.items.length, state.branchSlug],
  );

  const replaceWith = useCallback((product: Product) => {
    setState(withProduct(EMPTY, product));
  }, []);

  const setQty = useCallback((productId: number, qty: number) => {
    setState((prev) => {
      const items =
        qty < 1
          ? prev.items.filter((item) => item.productId !== productId)
          : prev.items.map((item) =>
              item.productId === productId
                ? { ...item, qty: Math.min(MAX_QTY, qty) }
                : item,
            );
      if (items.length === 0) return EMPTY;
      return { ...prev, items };
    });
  }, []);

  const remove = useCallback(
    (productId: number) => setQty(productId, 0),
    [setQty],
  );

  const clear = useCallback(() => setState(EMPTY), []);

  const value = useMemo<CartContextValue>(
    () => ({
      ...state,
      ready,
      count: state.items.reduce((sum, item) => sum + item.qty, 0),
      total: state.items.reduce((sum, item) => sum + item.qty * item.price, 0),
      addProduct,
      replaceWith,
      setQty,
      remove,
      clear,
    }),
    [state, ready, addProduct, replaceWith, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
