import "server-only";

import { connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notes } from "@/db/schema";
import {
  AUTHOR_MAX_LENGTH,
  NOTE_COLOR_THEMES,
  NOTE_MAX_LENGTH,
  NOTE_MIN_LENGTH,
  type Note,
  type NoteColorTheme,
} from "@/data/notesData";

/** Batas catatan yang ditampilkan di papan (terbaru dulu). */
const BOARD_LIMIT = 300;

/** Selalu dibaca per request (bukan saat build) agar papan selalu terbaru. */
export async function getNotes(): Promise<Note[]> {
  await connection();
  const db = await getDb();
  return db
    .select()
    .from(notes)
    .orderBy(desc(notes.createdAt), desc(notes.id))
    .limit(BOARD_LIMIT);
}

export interface NoteInput {
  content: string;
  authorName: string | null;
  isAnonymous: boolean;
  colorTheme: NoteColorTheme;
}

/** Validasi ulang di server — jangan percaya data dari browser. */
export function parseNoteInput(
  raw: unknown
): { ok: true; value: NoteInput } | { ok: false; error: string } {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: "Data catatan tidak valid." };
  }
  const data = raw as Record<string, unknown>;

  const content =
    typeof data.content === "string"
      ? data.content.trim().replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n")
      : "";
  if (content.length < NOTE_MIN_LENGTH) {
    return { ok: false, error: `Catatan minimal ${NOTE_MIN_LENGTH} karakter, ya.` };
  }
  if (content.length > NOTE_MAX_LENGTH) {
    return { ok: false, error: `Catatan maksimal ${NOTE_MAX_LENGTH} karakter.` };
  }

  const name =
    typeof data.authorName === "string"
      ? data.authorName.trim().replace(/\s+/g, " ").slice(0, AUTHOR_MAX_LENGTH)
      : "";
  const isAnonymous = data.isAnonymous === true || name === "";

  const colorTheme = NOTE_COLOR_THEMES.includes(data.colorTheme as NoteColorTheme)
    ? (data.colorTheme as NoteColorTheme)
    : "krem";

  return {
    ok: true,
    value: { content, authorName: isAnonymous ? null : name, isAnonymous, colorTheme },
  };
}

export async function insertNote(input: NoteInput): Promise<Note> {
  const db = await getDb();
  const [row] = await db
    .insert(notes)
    .values({ ...input, createdAt: new Date().toISOString() })
    .returning();
  return row;
}

export async function deleteNoteById(id: number): Promise<boolean> {
  const db = await getDb();
  const deleted = await db.delete(notes).where(eq(notes.id, id)).returning({ id: notes.id });
  return deleted.length > 0;
}
