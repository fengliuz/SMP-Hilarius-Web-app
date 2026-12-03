"use server";

import { refresh } from "next/cache";
import type { Note } from "@/data/notesData";
import { insertNote, parseNoteInput } from "@/lib/notes";

export type CreateNoteResult = { ok: true; note: Note } | { ok: false; error: string };

/**
 * Menempel catatan baru ke papan (tabel `notes`).
 * Papan bersifat publik tanpa akun, jadi tidak ada cek login di sini;
 * moderasi dilakukan guru lewat /admin.
 */
export async function createNote(input: unknown): Promise<CreateNoteResult> {
  const parsed = parseNoteInput(input);
  if (!parsed.ok) return parsed;

  try {
    const note = await insertNote(parsed.value);
    refresh(); // kirim ulang daftar catatan terbaru dalam respons yang sama
    return { ok: true, note };
  } catch (error) {
    console.error("Gagal menyimpan catatan:", error);
    return { ok: false, error: "Catatan gagal disimpan. Coba lagi sebentar lagi, ya." };
  }
}
