/** Format a taka amount, e.g. 1250 -> "৳1,250". Deterministic on server and client. */
export function formatPrice(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}
