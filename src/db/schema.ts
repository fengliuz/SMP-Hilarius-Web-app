import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { NOTE_COLOR_THEMES } from "../data/notesData";

/** Papan Ide & Catatan Siswa (/notes) */
export const notes = sqliteTable(
  "notes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    authorName: text("author_name"),
    isAnonymous: integer("is_anonymous", { mode: "boolean" }).notNull().default(false),
    content: text("content").notNull(),
    colorTheme: text("color_theme", { enum: NOTE_COLOR_THEMES }).notNull().default("krem"),
    // ISO 8601 (UTC), mis. 2026-12-03T02:15:00.000Z
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (table) => [index("notes_created_at_idx").on(table.createdAt)]
);

export type NoteRow = typeof notes.$inferSelect;
export type NewNoteRow = typeof notes.$inferInsert;
