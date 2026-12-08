import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ProductGrid } from "@/components/ProductGrid";
import { ApiError, getBranch, getBranchProducts } from "@/lib/api";
import { MAIN_BRANCH_SLUG } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function BranchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === MAIN_BRANCH_SLUG) {
    redirect("/");
  }

  let data;
  try {
    data = await Promise.all([getBranch(slug), getBranchProducts(slug)]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const [branch, products] = data;

  return (
    <AppShell branchLabel={`${branch.name} · Sub-branch`}>
      <ProductGrid
        title={`${branch.name} medicines`}
        subtitle={`${branch.location}. Tap a medicine to see what it is used for, then add it to your cart.`}
        products={products}
      />
    </AppShell>
  );
}
