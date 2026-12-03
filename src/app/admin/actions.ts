"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkAdminPassword,
  clearAdminSession,
  createAdminSession,
  isAdmin,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { deleteNoteById } from "@/lib/notes";

export interface LoginState {
  error: string | null;
}

export async function loginAdmin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) {
    return { error: "ADMIN_PASSWORD belum diatur di file .env.local." };
  }

  const password = formData.get("password");
  if (typeof password !== "string" || !checkAdminPassword(password)) {
    // Jeda singkat untuk memperlambat tebak-tebakan kata sandi
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Kata sandi salah." };
  }

  await createAdminSession();
  const target = formData.get("redirectTo");
  // Hanya boleh kembali ke halaman admin sendiri (cegah open redirect)
  redirect(typeof target === "string" && /^\/admin(\/[\w\-/]*)?$/.test(target) ? target : "/admin");
}

export async function logoutAdmin() {
  await clearAdminSession();
  redirect("/admin");
}

export async function deleteNote(id: number): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) {
    return { ok: false, error: "Sesi admin berakhir. Silakan masuk lagi." };
  }
  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "ID catatan tidak valid." };
  }

  const deleted = await deleteNoteById(id);
  refresh();
  return deleted ? { ok: true } : { ok: false, error: "Catatan sudah tidak ada." };
}
