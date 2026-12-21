import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/(shop)/account/actions";
import { AuthForm } from "@/components/auth-form";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Yönetim girişi", robots: { index: false } };

export default async function AdminLogin() {
  const u = await currentUser();
  if (u?.role === "admin") redirect("/admin");
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-20">
      <h1 className="font-display text-2xl font-extrabold">Yönetim paneli</h1>
      {u && <p className="mt-2 text-sm text-red-700">Bu hesabın yönetici yetkisi yok.</p>}
      <div className="mt-6">
        <AuthForm
          action={login}
          hidden={{ next: "/admin", admin: "1" }}
          submit="Giriş yap"
          fields={[
            { name: "email", label: "E-posta", type: "email", autoComplete: "email" },
            { name: "password", label: "Şifre", type: "password", autoComplete: "current-password" },
          ]}
        />
      </div>
    </div>
  );
}
