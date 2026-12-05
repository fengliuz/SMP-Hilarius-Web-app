/**
 * KODE BARU TORSO
 * Menyiapkan database SQLite: menjalankan migrasi (folder ./drizzle) lalu
 * mengisi data contoh bila tabelnya masih kosong:
 *   - notes   : catatan contoh Papan Ide
 *   - courses : materi dari src/data/mockData.ts
 *
 *   bun run db:setup
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { courses as mockCourses } from "../src/data/mockData";
import { seedNotes } from "../src/data/notesData";
import { courses, notes } from "../src/db/schema";
import { parseCourseInput } from "../src/lib/course-input";

const url = process.env.DATABASE_URL ?? "file:./data/lab.db";
const authToken = process.env.DATABASE_AUTH_TOKEN;

if (url.startsWith("file:")) {
  mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), {
    recursive: true,
  });
}

const client = createClient({
  url,
  ...(authToken ? { authToken } : {}),
});
const db = drizzle(client);

await migrate(db, { migrationsFolder: "./drizzle" });
console.log(`✓ Migrasi selesai (${url})`);

const [{ totalNotes }] = await db.select({ totalNotes: count() }).from(notes);
if (totalNotes === 0) {
  await db.insert(notes).values(seedNotes);
  console.log(`✓ ${seedNotes.length} catatan contoh ditambahkan ke papan`);
} else {
  console.log(
    `• Tabel notes sudah berisi ${totalNotes} catatan, seed dilewati`,
  );
}

const [{ totalCourses }] = await db
  .select({ totalCourses: count() })
  .from(courses);
if (totalCourses === 0) {
  const now = new Date().toISOString();
  const rows = mockCourses.map((mock) => {
    // File utama lama (fileUrl) digabung ke daftar file praktikum bila belum ada
    const files: { url: string; title?: string }[] = [...mock.practiceFiles];
    if (mock.fileUrl && !files.some((f) => f.url === mock.fileUrl)) {
      files.unshift({ url: mock.fileUrl, title: "File Praktikum Utama" });
    }
    const parsed = parseCourseInput({
      ...mock,
      practiceFiles: files,
      isPublished: true,
    });
    if (!parsed.ok)
      throw new Error(`Seed materi "${mock.title}" gagal: ${parsed.error}`);
    return { ...parsed.value, createdAt: now, updatedAt: now };
  });
  await db.insert(courses).values(rows);
  console.log(`✓ ${rows.length} materi contoh ditambahkan`);
} else {
  console.log(
    `• Tabel courses sudah berisi ${totalCourses} materi, seed dilewati`,
  );
}

client.close();

// Kode sebelumnya self server data
// /**
//  * Menyiapkan database SQLite: menjalankan migrasi (folder ./drizzle) lalu
//  * mengisi data contoh bila tabelnya masih kosong:
//  *   - notes   : catatan contoh Papan Ide
//  *   - courses : materi dari src/data/mockData.ts
//  *
//  *   bun run db:setup
//  */
// import { mkdirSync } from "node:fs";
// import path from "node:path";
// import { createClient } from "@libsql/client";
// import { count } from "drizzle-orm";
// import { drizzle } from "drizzle-orm/libsql";
// import { migrate } from "drizzle-orm/libsql/migrator";
// import { courses as mockCourses } from "../src/data/mockData";
// import { seedNotes } from "../src/data/notesData";
// import { courses, notes } from "../src/db/schema";
// import { parseCourseInput } from "../src/lib/course-input";

// const url = process.env.DATABASE_URL ?? "file:./data/lab.db";
// if (url.startsWith("file:")) {
//   mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
// }

// const client = createClient({ url });
// const db = drizzle(client);

// await migrate(db, { migrationsFolder: "./drizzle" });
// console.log(`✓ Migrasi selesai (${url})`);

// const [{ totalNotes }] = await db.select({ totalNotes: count() }).from(notes);
// if (totalNotes === 0) {
//   await db.insert(notes).values(seedNotes);
//   console.log(`✓ ${seedNotes.length} catatan contoh ditambahkan ke papan`);
// } else {
//   console.log(`• Tabel notes sudah berisi ${totalNotes} catatan, seed dilewati`);
// }

// const [{ totalCourses }] = await db.select({ totalCourses: count() }).from(courses);
// if (totalCourses === 0) {
//   const now = new Date().toISOString();
//   const rows = mockCourses.map((mock) => {
//     // File utama lama (fileUrl) digabung ke daftar file praktikum bila belum ada
//     const files: { url: string; title?: string }[] = [...mock.practiceFiles];
//     if (mock.fileUrl && !files.some((f) => f.url === mock.fileUrl)) {
//       files.unshift({ url: mock.fileUrl, title: "File Praktikum Utama" });
//     }
//     const parsed = parseCourseInput({ ...mock, practiceFiles: files, isPublished: true });
//     if (!parsed.ok) throw new Error(`Seed materi "${mock.title}" gagal: ${parsed.error}`);
//     return { ...parsed.value, createdAt: now, updatedAt: now };
//   });
//   await db.insert(courses).values(rows);
//   console.log(`✓ ${rows.length} materi contoh ditambahkan`);
// } else {
//   console.log(`• Tabel courses sudah berisi ${totalCourses} materi, seed dilewati`);
// }

// client.close();
