"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/(shop)/account/actions";

type Field = { name: string; label: string; type?: string; autoComplete?: string; minLength?: number };

export function AuthForm({
  action, fields, submit, hidden,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  hidden?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <div key={f.name}>
          <label className="label" htmlFor={f.name}>{f.label}</label>
          <input id={f.name} name={f.name} type={f.type ?? "text"} required autoComplete={f.autoComplete} minLength={f.minLength} className="input" />
        </div>
      ))}
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
