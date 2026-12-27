export type ProductOption = { label: string; priceDeltaCents: number };
export type Spec = { label: string; value: string };

export type ProductRow = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price_cents: number;
  compare_at_cents: number | null;
  status: "draft" | "active" | "archived";
  preorder: number;
  ship_estimate: string;
  preorder_limit: number | null;
  options: string;
  specs: string;
  images: string;
  sort: number;
};

export type Product = Omit<ProductRow, "options" | "specs" | "images"> & {
  options: ProductOption[];
  specs: Spec[];
  images: string[];
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "in_production"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export const ORDER_STATUSES: OrderStatus[] = [
  "pending_payment",
  "paid",
  "in_production",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export const STATUS_LABEL_EN: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  paid: "Pre-order confirmed",
  in_production: "In production",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const STATUS_LABEL_TR: Record<OrderStatus, string> = {
  pending_payment: "Ödeme bekleniyor",
  paid: "Ödendi",
  in_production: "Üretimde",
  shipped: "Kargoda",
  delivered: "Teslim edildi",
  cancelled: "İptal",
  refunded: "İade edildi",
};

export type Order = {
  id: number;
  code: string;
  access_token: string;
  user_id: number | null;
  email: string;
  name: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  /** Fatura adresi (JSON); boşsa teslimat adresiyle aynı. Okumak için lib/address.ts */
  billing: string;
  status: OrderStatus;
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  carrier: string;
  tracking_number: string;
  tracking_url: string;
  admin_note: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  name: string;
  option_label: string;
  unit_price_cents: number;
  qty: number;
};

export type Faq = { id: number; question: string; answer: string; sort: number; published: number };

export type TestResult = {
  id: number;
  title: string;
  method: string;
  result: string;
  metric: string;
  tested_on: string;
  image: string;
  sort: number;
  published: number;
};

export type CartLine = {
  productId: number;
  slug: string;
  name: string;
  optionLabel: string;
  unitPriceCents: number;
  qty: number;
  image: string;
};
