"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { OrderFormModal } from "@/components/OrderFormModal";
import { useCart } from "@/context/CartContext";
import { branchHref, MAIN_BRANCH } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const cart = useCart();
  const [orderOpen, setOrderOpen] = useState(false);

  const shopHref = cart.branchSlug ? branchHref(cart.branchSlug) : "/";
  const shopName = cart.branchName ?? MAIN_BRANCH.name;

  return (
    <AppShell branchLabel={cart.branchName ? `Cart · ${cart.branchName}` : "Cart"}>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Your cart
        </h1>

        {!cart.ready ? (
          <div className="mt-6 h-40 animate-pulse rounded-2xl bg-white" />
        ) : cart.items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-teal-200 bg-white p-10 text-center text-slate-500">
            <p>Your cart is empty.</p>
            <Link
              href={shopHref}
              className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Browse {shopName} medicines
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-slate-500">
              Ordering from{" "}
              <Link
                href={shopHref}
                className="font-semibold text-teal-800 hover:underline"
              >
                {cart.branchName}
              </Link>
            </p>

            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-3 rounded-2xl border border-teal-100 bg-white p-3 sm:gap-4 sm:p-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 shrink-0 rounded-xl bg-[#e7f6f1] object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatPrice(item.price)} each
                  </p>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.productId)}
                    className="mt-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name}`}
                      className="h-8 w-8 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      onClick={() => cart.setQty(item.productId, item.qty - 1)}
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name}`}
                      className="h-8 w-8 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      onClick={() => cart.setQty(item.productId, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm font-bold text-teal-800">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between rounded-2xl bg-teal-800 px-5 py-4 text-white">
              <span className="font-medium">Total</span>
              <span className="text-xl font-bold">
                {formatPrice(cart.total)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOrderOpen(true)}
              className="w-full rounded-2xl bg-teal-700 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              Order
            </button>
          </div>
        )}
      </div>
      <OrderFormModal open={orderOpen} onClose={() => setOrderOpen(false)} />
    </AppShell>
  );
}
