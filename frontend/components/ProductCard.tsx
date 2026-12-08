import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  const href = `/branch/${product.branch_slug}/product/${product.id}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm shadow-teal-900/5 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={href} className="block bg-[#e7f6f1] p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="mx-auto h-44 w-full max-w-[220px] object-contain"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Link href={href} className="block">
          <h2 className="text-base font-semibold text-slate-900">
            {product.name}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {product.used_for}
          </p>
        </Link>
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <p className="text-lg font-bold text-teal-800">
            {formatPrice(product.price_bdt)}
          </p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
