"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

// Matches from the start of the medicine name, or the start of any word in it.
// Case-insensitive. Example: "par" -> Paracetamol
function matchesSearch(name: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const n = name.toLowerCase();
  if (n.startsWith(q)) return true;
  return n.split(/[\s\-/(),]+/).some((word) => word.startsWith(q));
}

export function ProductGrid({
  title,
  subtitle,
  products,
}: {
  title: string;
  subtitle: string;
  products: Product[];
}) {
  const [query, setQuery] = useState("");

  // `products` only contains THIS branch's medicines (loaded per branch),
  // so another branch's products can never appear here.
  const results = useMemo(
    () => products.filter((p) => matchesSearch(p.name, query)),
    [products, query],
  );

  const searching = query.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-7">
        <label htmlFor="product-search" className="sr-only">
          Search medicines in this branch
        </label>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicines in this branch..."
            autoComplete="off"
            className="w-full rounded-2xl border border-teal-200 bg-white py-3 pl-12 pr-12 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15"
          />
          {searching ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition hover:bg-teal-50 hover:text-teal-800"
            >
              ✕
            </button>
          ) : null}
        </div>
      </div>

      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
          Medicines
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">{subtitle}</p>
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-teal-200 bg-white p-10 text-center text-slate-500">
          No medicines found for this branch.
        </p>
      ) : results.length === 0 ? (
        <p
          role="status"
          className="rounded-2xl border border-dashed border-rose-200 bg-white p-10 text-center font-medium text-rose-600"
        >
          Sorry, this product is currently unavailable.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}