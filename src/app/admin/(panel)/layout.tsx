import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/(shop)/account/actions";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: { default: "Yönetim", template: "%s · Yönetim" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 md:flex-row">
      <aside className="border-b border-ink/10 bg-ink text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-b-0">
        <div className="flex items-center justify-between px-4 py-4 md:block">
          <Link href="/admin" className="font-display text-lg font-extrabold">Yönetim</Link>
          <Link href="/" className="text-xs text-white/60 hover:text-white md:mt-1 md:block">Siteyi aç ↗</Link>
        </div>
        <AdminNav />
        <div className="hidden px-4 py-4 text-xs text-white/50 md:block">
          {admin.email}
          <form action={logout}><button className="mt-2 underline hover:text-white">Çıkış</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
