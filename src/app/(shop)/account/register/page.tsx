import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { register } from "../actions";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: PageProps<"/account/register">) {
  const next = String((await searchParams).next ?? "/account");
  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Create account</h1>
      <div className="mt-8">
        <AuthForm
          action={register}
          hidden={{ next }}
          submit="Create account"
          fields={[
            { name: "name", label: "Full name", autoComplete: "name" },
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password (min. 10 characters)", type: "password", autoComplete: "new-password", minLength: 10 },
          ]}
        />
      </div>
      <p className="mt-6 text-sm text-ink/65">
        Already have an account? <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold underline">Log in</Link>
      </p>
    </div>
  );
}
