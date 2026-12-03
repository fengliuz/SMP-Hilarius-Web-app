/**
 * Menyiapkan database SQLite: menjalankan migrasi (folder ./drizzle) lalu
 * mengisi catatan contoh jika tabel `notes` masih kosong.
 *
 *   bun run db:setup
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { seedNotes } from "../src/data/notesData";
import { notes } from "../src/db/schema";

const url = process.env.DATABASE_URL ?? "file:./data/lab.db";
if (url.startsWith("file:")) {
  mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
}

const client = createClient({ url });
const db = drizzle(client);

await migrate(db, { migrationsFolder: "./drizzle" });
console.log(`✓ Migrasi selesai (${url})`);

const [{ total }] = await db.select({ total: count() }).from(notes);
if (total === 0) {
  await db.insert(notes).values(seedNotes);
  console.log(`✓ ${seedNotes.length} catatan contoh ditambahkan ke papan`);
} else {
  console.log(`• Tabel notes sudah berisi ${total} catatan, seed dilewati`);
}

client.close();
