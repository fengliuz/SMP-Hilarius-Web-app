import "server-only";

import { and, eq, ne } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getDb } from "@/db";
import { courses } from "@/db/schema";
import { GRADE_LEVELS, type Course, type CourseInput } from "@/data/courseTypes";

/** Tag cache untuk semua data materi; di-invalidate setiap admin menyimpan/menghapus. */
export const COURSES_TAG = "courses";

function sortCourses(list: Course[]) {
  const gradeRank = (c: Course) => (c.grade ? GRADE_LEVELS.indexOf(c.grade) : GRADE_LEVELS.length);
  return [...list].sort(
    (a, b) => gradeRank(a) - gradeRank(b) || a.title.localeCompare(b.title, "id")
  );
}

// ---------- Untuk halaman siswa (di-cache, ikut prerender) ----------

export async function getPublishedCourses(): Promise<Course[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");
  const db = await getDb();
  const rows = await db.select().from(courses).where(eq(courses.isPublished, true));
  return sortCourses(rows);
}

export async function getPublishedCourseBySlug(slug: string): Promise<Course | null> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");
  const db = await getDb();
  const [row] = await db
    .select()
    .from(courses)
    .where(and(eq(courses.slug, slug), eq(courses.isPublished, true)))
    .limit(1);
  return row ?? null;
}

// ---------- Untuk admin (selalu segar per request) ----------

export async function getAllCoursesForAdmin(): Promise<Course[]> {
  await connection();
  const db = await getDb();
  return sortCourses(await db.select().from(courses));
}

export async function getCourseByIdForAdmin(id: number): Promise<Course | null> {
  await connection();
  const db = await getDb();
  const [row] = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  return row ?? null;
}

/** Pastikan slug unik: tambahkan -2, -3, ... bila sudah dipakai materi lain. */
async function uniqueSlug(base: string, excludeId?: number) {
  const db = await getDb();
  for (let n = 1; n < 500; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const [taken] = await db
      .select({ id: courses.id })
      .from(courses)
      .where(
        excludeId
          ? and(eq(courses.slug, candidate), ne(courses.id, excludeId))
          : eq(courses.slug, candidate)
      )
      .limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${Date.now()}`;
}

export async function insertCourse(input: CourseInput): Promise<Course> {
  const db = await getDb();
  const now = new Date().toISOString();
  const [row] = await db
    .insert(courses)
    .values({ ...input, slug: await uniqueSlug(input.slug), createdAt: now, updatedAt: now })
    .returning();
  return row;
}

export async function updateCourse(id: number, input: CourseInput): Promise<Course | null> {
  const db = await getDb();
  const [row] = await db
    .update(courses)
    .set({ ...input, slug: await uniqueSlug(input.slug, id), updatedAt: new Date().toISOString() })
    .where(eq(courses.id, id))
    .returning();
  return row ?? null;
}

export async function deleteCourseById(id: number): Promise<boolean> {
  const db = await getDb();
  const deleted = await db.delete(courses).where(eq(courses.id, id)).returning({ id: courses.id });
  return deleted.length > 0;
}
