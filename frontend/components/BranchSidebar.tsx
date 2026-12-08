"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSidebar } from "@/context/SidebarContext";
import {
  MAIN_BRANCH,
  MAIN_BRANCH_SLUG,
  SUB_BRANCHES,
  branchHref,
  type BranchLink,
} from "@/lib/constants";

function slugFromPath(pathname: string): string | null {
  if (pathname === "/") return MAIN_BRANCH_SLUG;
  const match = pathname.match(/^\/branch\/([^/]+)/);
  return match ? match[1] : null;
}

function BranchItem({
  branch,
  active,
  isMain,
  cartCount,
  onNavigate,
}: {
  branch: BranchLink;
  active: boolean;
  isMain?: boolean;
  cartCount: number;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={branchHref(branch.slug)}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition ${
        active
          ? "bg-teal-700 text-white shadow-sm"
          : "text-slate-700 hover:bg-teal-50"
      }`}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">{branch.name}</span>
          {isMain ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                active ? "bg-white/20 text-white" : "bg-teal-100 text-teal-800"
              }`}
            >
              Main
            </span>
          ) : null}
        </span>
        <span
          className={`block text-xs ${active ? "text-teal-100" : "text-slate-500"}`}
        >
          {branch.area}
        </span>
      </span>
      {cartCount > 0 ? (
        <span
          title="Items in your cart"
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
            active ? "bg-white text-teal-800" : "bg-rose-500 text-white"
          }`}
        >
          {cartCount}
        </span>
      ) : null}
    </Link>
  );
}

export function BranchSidebar() {
  const pathname = usePathname();
  const { open, ready, setOpen, closeOnMobile } = useSidebar();
  const cart = useCart();

  const activeSlug = slugFromPath(pathname);
  const countFor = (slug: string) => (cart.branchSlug === slug ? cart.count : 0);

  // On phones the sidebar is a drawer. Keep it hidden until we know the
  // screen size, so it never flashes open on first paint.
  const mobileShown = ready && open;

  const mobileClasses = mobileShown
    ? "translate-x-0"
    : "-translate-x-full invisible";
  const desktopClasses = open ? "lg:visible lg:ml-0" : "lg:invisible lg:-ml-72";

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-16 z-20 bg-slate-900/40 transition-opacity duration-200 lg:hidden ${
          mobileShown ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="branch-sidebar"
        aria-label="Branches"
        className={`fixed left-0 top-16 z-30 h-[calc(100dvh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-teal-100 bg-white transition-all duration-200 lg:sticky lg:z-10 lg:translate-x-0 lg:self-start ${mobileClasses} ${desktopClasses}`}
      >
        <div className="px-5 pb-2 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700">
            Main branch
          </p>
        </div>
        <nav className="px-3">
          <BranchItem
            branch={MAIN_BRANCH}
            isMain
            active={activeSlug === MAIN_BRANCH_SLUG}
            cartCount={countFor(MAIN_BRANCH_SLUG)}
            onNavigate={closeOnMobile}
          />
        </nav>

        <div className="px-5 pb-2 pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-700">
            Sub-branches
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tap a branch to see its medicines and prices.
          </p>
        </div>
        <nav className="flex flex-col gap-1 px-3 pb-8">
          {SUB_BRANCHES.map((branch) => (
            <BranchItem
              key={branch.slug}
              branch={branch}
              active={activeSlug === branch.slug}
              cartCount={countFor(branch.slug)}
              onNavigate={closeOnMobile}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
