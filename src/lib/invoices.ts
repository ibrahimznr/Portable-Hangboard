import "server-only";
import { get, run, tx } from "./db";
import { settings } from "./store";
import type { Order, OrderStatus } from "./types";

export type Invoice = {
  id: number;
  order_id: number;
  number: string;
  /** Satıcı bilgileri fatura kesildiği andaki haliyle saklanır; ayarlar sonradan değişse de fatura değişmez. */
  seller_name: string;
  seller_address: string;
  seller_tax_id: string;
  seller_email: string;
  created_at: string;
};

/** Yalnız ödemesi alınmış siparişe fatura kesilir. */
const INVOICEABLE: OrderStatus[] = ["paid", "in_production", "shipped", "delivered"];
export const canInvoice = (status: OrderStatus) => INVOICEABLE.includes(status);

export function invoiceFor(orderId: number) {
  return get<Invoice>("SELECT * FROM invoices WHERE order_id = ?", orderId);
}

/** Siparişe sıradaki numarayla fatura keser; zaten varsa olanı döndürür. */
export function createInvoiceFor(orderId: number): Invoice | undefined {
  const s = settings();
  return tx(() => {
    const existing = invoiceFor(orderId);
    if (existing) return existing;
    const order = get<Order>("SELECT * FROM orders WHERE id = ?", orderId);
    if (!order || !canInvoice(order.status)) return undefined;
    const next = (get<{ n: number }>("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM invoices")?.n ?? 1);
    run(
      `INSERT INTO invoices (id, order_id, number, seller_name, seller_address, seller_tax_id, seller_email) VALUES (?,?,?,?,?,?,?)`,
      next, orderId, `INV-${new Date().getUTCFullYear()}-${String(next).padStart(4, "0")}`,
      s.invoice_seller_name || s.store_name || "", s.invoice_address || "", s.invoice_tax_id || "", s.contact_email || ""
    );
    return invoiceFor(orderId);
  });
}
