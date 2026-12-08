export type Branch = {
  id: number;
  name: string;
  slug: string;
  location: string;
  is_main: boolean;
};

export type Product = {
  id: number;
  branch_id: number;
  branch_slug: string;
  branch_name: string;
  name: string;
  description: string;
  used_for: string;
  price_bdt: number;
  image_url: string;
};

export type OrderResponse = {
  ok: boolean;
  order_id: number;
  message: string;
};
