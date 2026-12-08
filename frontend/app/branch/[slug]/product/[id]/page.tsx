import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { AppShell } from "@/components/AppShell";
import { ApiError, getProduct } from "@/lib/api";
import { branchHref } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId < 1) notFound();

  let product;
  try {
    product = await getProduct(productId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  if (product.branch_slug !== slug) notFound();

  return (
    <AppShell branchLabel={`${product.branch_name} · ${product.name}`}>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link
          href={branchHref(slug)}
          className="text-sm font-medium text-teal-700 hover:underline"
        >
          ← Back to {product.branch_name} medicines
        </Link>
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-[#e7f6f1] p-6 sm:p-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image_url}
              alt={product.name}
              className="mx-auto h-64 w-full object-contain sm:h-80"
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-2 text-2xl font-bold text-teal-800">
              {formatPrice(product.price_bdt)}
            </p>
            <section className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Description
              </h2>
              <p className="mt-2 text-slate-700">{product.description}</p>
            </section>
            <section className="mt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                What it is used for
              </h2>
              <p className="mt-2 text-slate-700">{product.used_for}</p>
            </section>
            <div className="mt-8 max-w-sm">
              <AddToCartButton product={product} large />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
