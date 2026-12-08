"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/api";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none ring-teal-600 focus:border-teal-600 focus:ring-2";

export function OrderFormModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const cart = useCart();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [thanks, setThanks] = useState("");
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!thanks) return;
    const timeout = window.setTimeout(() => {
      setThanks("");
      setName("");
      setAddress("");
      setMobile("");
      onCloseRef.current();
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [thanks]);

  function close() {
    if (loading) return;
    setError("");
    setThanks("");
    setName("");
    setAddress("");
    setMobile("");
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        setError("");
        setThanks("");
        setName("");
        setAddress("");
        setMobile("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!cart.branchSlug || cart.items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    const digits = mobile.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 14) {
      setError("Enter a valid mobile number, e.g. 01XXXXXXXXX.");
      return;
    }

    setLoading(true);
    try {
      const result = await createOrder({
        branch_slug: cart.branchSlug,
        customer_name: name.trim(),
        address: address.trim(),
        mobile: digits,
        items: cart.items.map((item) => ({
          product_id: item.productId,
          quantity: item.qty,
        })),
      });
      cart.clear();
      setThanks(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Place order"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {thanks ? (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
              ✓
            </div>
            <p className="mt-4 text-base font-medium text-slate-900">
              {thanks}
            </p>
            <button
              type="button"
              className="mt-6 w-full rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              onClick={close}
              autoFocus
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Place order</h3>
              <p className="mt-1 text-sm text-slate-500">
                Ordering from {cart.branchName ?? "JIM Pharmacy"}. We will call you to confirm.
              </p>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <input
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Address
              <textarea
                required
                minLength={5}
                maxLength={400}
                rows={3}
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Mobile number
              <input
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                minLength={10}
                maxLength={20}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className={inputClass}
              />
            </label>
            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {error}
              </p>
            ) : null}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={close}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-teal-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {loading ? "Sending…" : "Order"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
