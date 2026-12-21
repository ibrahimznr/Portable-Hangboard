import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { login } from "../actions";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  const next = String((await searchParams).next ?? "/account");
  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Log in</h1>
      <div className="mt-8">
        <AuthForm
          action={login}
          hidden={{ next }}
          submit="Log in"
          fields={[
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
          ]}
        />
      </div>
      <p className="mt-6 text-sm text-ink/65">
        New here? <Link href={`/account/register?next=${encodeURIComponent(next)}`} className="font-semibold underline">Create an account</Link>
        <br />
        No account needed to order — <Link href="/order-status" className="underline">look up an order</Link> with its code.
      </p>
    </div>
  );
}
