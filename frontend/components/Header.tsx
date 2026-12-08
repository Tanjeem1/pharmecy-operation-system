"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSidebar } from "@/context/SidebarContext";

export function Header({ branchLabel }: { branchLabel: string }) {
  const { toggle, open } = useSidebar();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-teal-900/20 bg-teal-800 text-white shadow-sm">
      <div className="flex h-full items-center gap-3 px-3 sm:px-5">
        <button
          type="button"
          aria-label={open ? "Close branch menu" : "Open branch menu"}
          aria-expanded={open}
          aria-controls="branch-sidebar"
          onClick={toggle}
          className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-white/10 transition hover:bg-white/20"
        >
          <span className="block h-0.5 w-5 rounded bg-white" />
          <span className="block h-0.5 w-5 rounded bg-white" />
          <span className="block h-0.5 w-5 rounded bg-white" />
        </button>

        <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-2xl font-black leading-none text-teal-800"
          >
            +
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-bold leading-tight tracking-tight">
              JIM Pharmacy
            </span>
            <span className="block truncate text-xs text-teal-100">
              {branchLabel}
            </span>
          </span>
        </Link>

        <Link
          href="/cart"
          aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
          className="relative flex shrink-0 items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-50"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L21 7H6" />
          </svg>
          <span className="hidden sm:inline">Cart</span>
          {count > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
              {count}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
