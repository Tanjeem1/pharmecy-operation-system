import type { Branch, OrderResponse, Product } from "./types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    next: { revalidate: 60 },
  });
  if (!response.ok) {
    throw new ApiError(response.status, `Request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

export function getBranches() {
  return getJson<Branch[]>("/branches");
}

export function getBranch(slug: string) {
  return getJson<Branch>(`/branches/${encodeURIComponent(slug)}`);
}

export function getBranchProducts(slug: string) {
  return getJson<Product[]>(`/branches/${encodeURIComponent(slug)}/products`);
}

export function getProduct(id: number) {
  return getJson<Product>(`/products/${id}`);
}

export type OrderPayload = {
  branch_slug: string;
  customer_name: string;
  address: string;
  mobile: string;
  items: { product_id: number; quantity: number }[];
};

function errorMessage(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item: { msg?: string }) =>
        (item?.msg ?? "").replace(/^Value error,\s*/, ""),
      )
      .filter(Boolean);
    if (messages.length > 0) return messages.join(". ");
  }
  return "Could not place the order. Please check your details and try again.";
}

export async function createOrder(
  payload: OrderPayload,
): Promise<OrderResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Cannot reach the pharmacy server. Please check your connection and try again.",
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    /* non-JSON error body */
  }

  if (!response.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new Error(errorMessage(detail));
  }
  return data as OrderResponse;
}
