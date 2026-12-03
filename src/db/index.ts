import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import * as schema from "./schema";

/**
 * Koneksi SQLite tunggal untuk seluruh aplikasi.
 * Lokasi file diatur lewat DATABASE_URL (default: file:./data/lab.db).
 * Migrasi di folder ./drizzle dijalankan otomatis saat pertama kali dipakai.
 */
const DATABASE_URL = process.env.DATABASE_URL ?? "file:./data/lab.db";

type Db = LibSQLDatabase<typeof schema>;

// Disimpan di globalThis agar hot-reload `next dev` tidak membuka koneksi baru terus.
const globalForDb = globalThis as unknown as {
  __labDbClient?: Client;
  __labDbReady?: Promise<Db>;
};

function connect(): Promise<Db> {
  if (DATABASE_URL.startsWith("file:")) {
    const filePath = path.resolve(DATABASE_URL.slice("file:".length));
    mkdirSync(path.dirname(filePath), { recursive: true });
  }
  globalForDb.__labDbClient ??= createClient({ url: DATABASE_URL });
  const db = drizzle(globalForDb.__labDbClient, { schema });
  return migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") }).then(() => db);
}

/** Ambil koneksi database yang sudah siap (migrasi terjamin sudah jalan). */
export function getDb(): Promise<Db> {
  globalForDb.__labDbReady ??= connect().catch((error) => {
    globalForDb.__labDbReady = undefined; // izinkan coba lagi di request berikutnya
    throw error;
  });
  return globalForDb.__labDbReady;
}
