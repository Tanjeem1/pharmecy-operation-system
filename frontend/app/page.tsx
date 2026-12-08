import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ProductGrid } from "@/components/ProductGrid";
import { ApiError, getBranch, getBranchProducts } from "@/lib/api";
import { MAIN_BRANCH_SLUG } from "@/lib/constants";

// Render per request (so the build never needs the API); data is cached 60s in lib/api.ts.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let data;
  try {
    data = await Promise.all([
      getBranch(MAIN_BRANCH_SLUG),
      getBranchProducts(MAIN_BRANCH_SLUG),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const [branch, products] = data;

  return (
    <AppShell branchLabel={`${branch.name} · Main branch`}>
      <ProductGrid
        title={`${branch.name} medicines`}
        subtitle={`${branch.location}. Browse medicines, open one for details, and order from this branch.`}
        products={products}
      />
    </AppShell>
  );
}
