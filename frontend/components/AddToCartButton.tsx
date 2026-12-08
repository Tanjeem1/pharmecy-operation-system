"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";

export function AddToCartButton({
  product,
  large = false,
}: {
  product: Product;
  large?: boolean;
}) {
  const { addProduct, replaceWith, branchName } = useCart();
  const [added, setAdded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function flashAdded() {
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1600);
  }

  function onAdd() {
    if (addProduct(product) === "needs-confirm") {
      setConfirmOpen(true);
      return;
    }
    flashAdded();
  }

  function onConfirmSwitch() {
    replaceWith(product);
    setConfirmOpen(false);
    flashAdded();
  }

  const size = large
    ? "w-full rounded-2xl px-5 py-3.5 text-base"
    : "rounded-xl px-4 py-2 text-sm";

  return (
    <>
      <button
        type="button"
        onClick={onAdd}
        aria-live="polite"
        className={`${size} font-semibold text-white shadow-sm transition active:scale-[0.98] ${
          added ? "bg-emerald-600" : "bg-teal-700 hover:bg-teal-800"
        }`}
      >
        {added ? "Added ✓" : "Add to cart"}
      </button>
      <ConfirmDialog
        open={confirmOpen}
        title="Start a new cart?"
        message={`Your cart has items from ${branchName ?? "another branch"}. Each order is for one branch, so adding ${product.name} from ${product.branch_name} will clear your current cart.`}
        confirmLabel={`Switch to ${product.branch_name}`}
        cancelLabel="Keep current cart"
        onConfirm={onConfirmSwitch}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
