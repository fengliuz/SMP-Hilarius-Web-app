"use server";

import { refresh, updateTag } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { parseCourseInput } from "@/lib/course-input";
import { COURSES_TAG, deleteCourseById, insertCourse, updateCourse } from "@/lib/courses";

export type SaveCourseResult =
  | { ok: true; id: number; slug: string; isPublished: boolean }
  | { ok: false; error: string };

const SESSION_EXPIRED = "Sesi admin berakhir. Silakan masuk lagi (perubahan belum tersimpan).";

/** Buat materi baru (id = null) atau simpan perubahan materi yang ada. */
export async function saveCourse(id: number | null, data: unknown): Promise<SaveCourseResult> {
  if (!(await isAdmin())) return { ok: false, error: SESSION_EXPIRED };
  if (id !== null && (!Number.isInteger(id) || id <= 0)) {
    return { ok: false, error: "ID materi tidak valid." };
  }

  const parsed = parseCourseInput(data);
  if (!parsed.ok) return parsed;

  try {
    const saved = id === null ? await insertCourse(parsed.value) : await updateCourse(id, parsed.value);
    if (!saved) return { ok: false, error: "Materi tidak ditemukan (mungkin sudah dihapus)." };
    updateTag(COURSES_TAG); // katalog, beranda & halaman materi langsung memakai data baru
    return { ok: true, id: saved.id, slug: saved.slug, isPublished: saved.isPublished };
  } catch (error) {
    console.error("Gagal menyimpan materi:", error);
    return { ok: false, error: "Materi gagal disimpan. Coba lagi." };
  }
}

export async function deleteCourse(id: number): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: SESSION_EXPIRED };
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "ID materi tidak valid." };

  const deleted = await deleteCourseById(id);
  updateTag(COURSES_TAG);
  refresh(); // daftar admin ikut diperbarui
  return deleted ? { ok: true } : { ok: false, error: "Materi sudah tidak ada." };
}
