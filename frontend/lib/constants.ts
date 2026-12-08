export const MAIN_BRANCH_SLUG = "uttara";

export type BranchLink = {
  slug: string;
  name: string;
  area: string;
};

export const MAIN_BRANCH: BranchLink = {
  slug: MAIN_BRANCH_SLUG,
  name: "Uttara",
  area: "Dhaka",
};

/** Sub-branches in the order they appear in the sidebar. */
export const SUB_BRANCHES: readonly BranchLink[] = [
  { slug: "mohakhali", name: "Mohakhali", area: "Dhaka" },
  { slug: "farmgate", name: "Farmgate", area: "Dhaka" },
  { slug: "banani", name: "Banani", area: "Dhaka" },
];

/** Href for a branch's catalog page. The main branch lives at "/". */
export function branchHref(slug: string): string {
  return slug === MAIN_BRANCH_SLUG ? "/" : `/branch/${slug}`;
}
