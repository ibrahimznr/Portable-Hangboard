import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderView } from "@/components/order-view";
import { currentUser } from "@/lib/auth";
import { orderByCode } from "@/lib/orders";

export const metadata: Metadata = { title: "Order status", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order-status/[code]">) {
  const { code } = await params;
  const t = String((await searchParams).t ?? "");
  const order = orderByCode(code);
  const user = await currentUser();
  const allowed = order && (order.access_token === t || (user && (user.id === order.user_id || user.role === "admin")));
  if (!order || !allowed) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 font-display text-3xl font-extrabold tracking-tight">Order status</h1>
      <OrderView order={order} />
    </div>
  );
}
