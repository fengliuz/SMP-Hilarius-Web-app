/**
 * Tipe & aturan bersama Papan Ide (/notes) — aman dipakai di server maupun browser.
 *
 * Bentuk `Note` = baris tabel SQLite `notes` (lihat src/db/schema.ts):
 *   id           -> id            (integer, autoincrement)
 *   authorName   -> author_name   (NULL jika anonim)
 *   isAnonymous  -> is_anonymous
 *   content      -> content
 *   colorTheme   -> color_theme
 *   createdAt    -> created_at    (string ISO 8601)
 */

export const NOTE_COLOR_THEMES = ["krem", "kuning", "biru"] as const;
export type NoteColorTheme = (typeof NOTE_COLOR_THEMES)[number];

export interface Note {
  id: number;
  authorName: string | null;
  isAnonymous: boolean;
  content: string;
  colorTheme: NoteColorTheme;
  createdAt: string;
}

export const NOTE_MIN_LENGTH = 5;
export const NOTE_MAX_LENGTH = 280;
export const AUTHOR_MAX_LENGTH = 40;

export const NOTE_COLOR_OPTIONS: { value: NoteColorTheme; label: string }[] = [
  { value: "krem", label: "Krem Kekuningan" },
  { value: "kuning", label: "Kuning Lembut" },
  { value: "biru", label: "Biru Muda" },
];

/** Catatan awal yang dimasukkan oleh `bun run db:setup` bila tabel masih kosong. */
export const seedNotes: Omit<Note, "id">[] = [
  {
    authorName: "Rafael 7C",
    isAnonymous: false,
    content:
      "Tips: simpan pekerjaan kalian di folder masing-masing dan beri nama file yang jelas, supaya tidak tertukar dengan kelas lain.",
    colorTheme: "kuning",
    createdAt: "2026-11-25T01:10:00.000Z",
  },
  {
    authorName: null,
    isAnonymous: true,
    content:
      "Pertanyaan: apa bedanya kabel straight dan crossover di materi jaringan LAN? Ada yang bisa bantu jelaskan?",
    colorTheme: "biru",
    createdAt: "2026-11-27T04:45:00.000Z",
  },
  {
    authorName: "Clara 9A",
    isAnonymous: false,
    content:
      "Terima kasih untuk yang sudah merapikan kabel mouse di meja 12. Lab jadi lebih rapi dan enak dipakai!",
    colorTheme: "krem",
    createdAt: "2026-11-29T02:20:00.000Z",
  },
  {
    authorName: null,
    isAnonymous: true,
    content:
      "Tadi baru paham kenapa perulangan for di Python berhenti di angka sebelum batas. Ternyata range(1, 5) itu cuma sampai 4!",
    colorTheme: "krem",
    createdAt: "2026-12-02T06:05:00.000Z",
  },
  {
    authorName: "Kevin 8B",
    isAnonymous: false,
    content:
      "Usul: bagaimana kalau ada lomba kecil membuat game Scratch tiap akhir semester? Pemenangnya dipajang di papan ini.",
    colorTheme: "kuning",
    createdAt: "2026-12-02T03:40:00.000Z",
  },
  {
    authorName: "Guru Informatika",
    isAnonymous: false,
    content:
      "Selamat datang di Papan Ide! Tuliskan gagasan, pertanyaan, atau semangat positif untuk teman-teman di lab. Ingat: tulis dengan sopan, ya.",
    colorTheme: "biru",
    createdAt: "2026-12-03T00:15:00.000Z",
  },
];
