import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import {
  GRADE_LEVELS,
  type Chapter,
  type PracticeFile,
  type QuizQuestion,
} from "../data/courseTypes";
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

/**
 * Materi pembelajaran. Bagian yang bentuknya bebas (bab, kuis, file, daftar)
 * disimpan sebagai JSON agar satu materi tersimpan utuh dalam satu baris.
 */
export const courses = sqliteTable(
  "courses",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    grade: text("grade", { enum: GRADE_LEVELS }),
    category: text("category"),
    summary: text("summary"),
    estimatedMinutes: integer("estimated_minutes"),
    isPopular: integer("is_popular", { mode: "boolean" }).notNull().default(false),
    isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
    learningObjectives: text("learning_objectives", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .$defaultFn(() => []),
    softwareUsed: text("software_used", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .$defaultFn(() => []),
    chapters: text("chapters", { mode: "json" })
      .$type<Chapter[]>()
      .notNull()
      .$defaultFn(() => []),
    practiceFiles: text("practice_files", { mode: "json" })
      .$type<PracticeFile[]>()
      .notNull()
      .$defaultFn(() => []),
    quizQuestions: text("quiz_questions", { mode: "json" })
      .$type<QuizQuestion[]>()
      .notNull()
      .$defaultFn(() => []),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (table) => [index("courses_published_idx").on(table.isPublished)]
);

export type NoteRow = typeof notes.$inferSelect;
export type NewNoteRow = typeof notes.$inferInsert;
