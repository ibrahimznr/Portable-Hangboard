import { STATUS_LABEL_TR, type OrderStatus } from "@/lib/types";

const COLORS: Record<OrderStatus, string> = {
  pending_payment: "bg-zinc-100 text-zinc-700",
  paid: "bg-emerald-100 text-emerald-800",
  in_production: "bg-amber-100 text-amber-800",
  shipped: "bg-sky-100 text-sky-800",
  delivered: "bg-indigo-100 text-indigo-800",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[status]}`}>{STATUS_LABEL_TR[status]}</span>;
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-2xl font-extrabold">{children}</h1>
      {action}
    </div>
  );
}

export function Saved({ show }: { show: boolean }) {
  return show ? <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 ring-1 ring-emerald-200">Kaydedildi.</p> : null;
}
