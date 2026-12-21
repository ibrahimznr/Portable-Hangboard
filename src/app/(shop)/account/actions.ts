"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearAttempts, endSession, hashPassword, noteFailedAttempt, startSession, tooManyAttempts, verifyPassword,
} from "@/lib/auth";
import { get, run } from "@/lib/db";

export type FormState = { error?: string } | undefined;

function safeNext(n: FormDataEntryValue | null, fallback: string) {
  const s = String(n || "");
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

async function ip() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0] || "local";
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const key = "login:" + (await ip());
  if (tooManyAttempts(key)) return { error: "Too many attempts. Please try again in 15 minutes." };
  const u = get<{ id: number; password_hash: string; role: string }>("SELECT id, password_hash, role FROM users WHERE email = ?", email);
  if (!u || !(await verifyPassword(password, u.password_hash))) {
    noteFailedAttempt(key);
    return { error: "Incorrect email or password." };
  }
  clearAttempts(key);
  await startSession(u.id);
  redirect(safeNext(fd.get("next"), u.role === "admin" && fd.get("admin") ? "/admin" : "/account"));
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(10, "Password must be at least 10 characters.").max(200),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const p = registerSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password") });
  if (!p.success) return { error: p.error.issues[0].message };
  if (get("SELECT 1 FROM users WHERE email = ?", p.data.email)) return { error: "An account with this email already exists." };
  const id = Number(
    run("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)", p.data.email, p.data.name, await hashPassword(p.data.password)).lastInsertRowid
  );
  // Not: e-posta doğrulanmadığı için eski misafir siparişleri bu hesaba otomatik BAĞLANMAZ
  // (başkasının e-postasıyla kayıt olup adresini görmeyi önler).
  await startSession(id);
  redirect(safeNext(fd.get("next"), "/account"));
}

export async function logout() {
  await endSession();
  redirect("/");
}
