import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

type Db = LibSQLDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  __labDbClient?: Client;
  __labDbInstance?: Db;
};

function createDbInstance(): Db {
  const url = process.env.DATABASE_URL ?? "file:./data/lab.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN;

  if (url.startsWith("file:")) {
    const filePath = path.resolve(url.slice("file:".length));
    mkdirSync(path.dirname(filePath), { recursive: true });
  }

  globalForDb.__labDbClient ??= createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });

  globalForDb.__labDbInstance ??= drizzle(globalForDb.__labDbClient, { schema });
  return globalForDb.__labDbInstance;
}

/** Ambil instance database Drizzle yang siap pakai. */
export async function getDb(): Promise<Db> {
  return createDbInstance();
}