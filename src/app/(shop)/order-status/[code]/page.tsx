import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OrderView } from "@/components/order-view";
import { currentUser, noteFailedAttempt, tooManyAttempts } from "@/lib/auth";
import { orderByCode } from "@/lib/orders";

export const metadata: Metadata = { title: "Order status", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order-status/[code]">) {
  const code = decodeURIComponent((await params).code);
  const t = String((await searchParams).t ?? "");
  const order = orderByCode(code);
  const user = await currentUser();
  // Tam görünüm (ad, adres, tutar): gizli bağlantı, siparişin sahibi ya da admin.
  // Yalnız kodu bilen ziyaretçi durum, ürün ve kargo bilgisini görür; kişisel bilgiyi görmez.
  const full = !!order && (order.access_token === t || (!!user && (user.id === order.user_id || user.role === "admin")));

  if (!full) {
    const key = "lookup:" + ((await headers()).get("x-forwarded-for")?.split(",")[0] || "local");
    if (tooManyAttempts(key)) redirect("/order-status?e=limit");
    if (!order) {
      noteFailedAttempt(key);
      redirect("/order-status?e=notfound");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 font-display text-3xl font-extrabold tracking-tight">Order status</h1>
      <OrderView order={order!} full={full} />
    </div>
  );
}
