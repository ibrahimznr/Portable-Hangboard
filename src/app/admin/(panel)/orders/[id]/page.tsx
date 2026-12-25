import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle, Saved, StatusBadge } from "@/components/admin-ui";
import { OrderActions, OrderDetails } from "@/components/order-details";
import { get } from "@/lib/db";
import type { Order } from "@/lib/types";

export default async function OrderDetail({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  const id = Number((await params).id);
  const o = get<Order>("SELECT * FROM orders WHERE id = ?", id);
  if (!o) notFound();

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-ink/60 hover:underline">← Siparişler</Link>
      <PageTitle action={<StatusBadge status={o.status} />}>
        <span className="font-mono">{o.code}</span>
      </PageTitle>
      <Saved show={!!(await searchParams).saved} />
      <OrderActions order={o} />
      <OrderDetails order={o} />
    </>
  );
}
