import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Login admin sederhana untuk jaringan lokal lab.
 * - Kata sandi diatur di .env.local -> ADMIN_PASSWORD
 * - Sesi disimpan di cookie httpOnly bertanda tangan HMAC (berlaku 8 jam)
 */

const COOKIE_NAME = "lab_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;

function getSecret(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return process.env.ADMIN_SESSION_SECRET || `smp-hilarius-lab:${password}`;
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(expiresAt: number, secret: string) {
  return createHmac("sha256", secret).update(String(expiresAt)).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkAdminPassword(input: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  return safeEqual(input, password);
}

export async function createAdminSession() {
  const secret = getSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD belum diatur.");
  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  const store = await cookies();
  store.set(COOKIE_NAME, `${expiresAt}.${sign(expiresAt, secret)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
    // Lab memakai http di LAN; set ADMIN_COOKIE_SECURE=true jika sudah memakai https.
    secure: process.env.ADMIN_COOKIE_SECURE === "true",
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const secret = getSecret();
  if (!secret) return false;
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;

  const [expiresRaw, signature] = value.split(".");
  const expiresAt = Number(expiresRaw);
  if (!signature || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  return safeEqual(signature, sign(expiresAt, secret));
}
