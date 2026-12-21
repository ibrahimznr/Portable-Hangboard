import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { get } from "./db";

const COOKIE = "hb_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 gün

function key() {
  const s = process.env.SESSION_SECRET || "";
  if (s.length < 32) throw new Error("SESSION_SECRET must be set (at least 32 characters). See .env.example");
  return new TextEncoder().encode(s);
}

export type SessionUser = { id: number; email: string; name: string; role: "customer" | "admin" };

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function startSession(userId: number) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const uid = Number(payload.uid);
    // Rol her istekte veritabanından okunur: admin yetkisi geri alınırsa hemen etkili olur.
    const u = get<SessionUser>("SELECT id, email, name, role FROM users WHERE id = ?", uid);
    return u ?? null;
  } catch {
    return null;
  }
}

export async function requireUser(next = "/account") {
  const u = await currentUser();
  if (!u) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin() {
  const u = await currentUser();
  if (!u || u.role !== "admin") redirect("/admin/login");
  return u;
}

// Basit bellek içi deneme sınırı (tek sunucu için yeterli)
const attempts = new Map<string, { n: number; until: number }>();
export function tooManyAttempts(id: string) {
  const a = attempts.get(id);
  return !!a && a.n >= 8 && a.until > Date.now();
}
export function noteFailedAttempt(id: string) {
  const a = attempts.get(id);
  const now = Date.now();
  if (!a || a.until < now) attempts.set(id, { n: 1, until: now + 15 * 60 * 1000 });
  else a.n++;
}
export function clearAttempts(id: string) {
  attempts.delete(id);
}
