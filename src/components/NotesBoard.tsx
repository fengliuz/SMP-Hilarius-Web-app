"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type CSSProperties,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  CircleCheck,
  HatGlasses,
  Lightbulb,
  LoaderCircle,
  Palette,
  RotateCcw,
  Search,
  Send,
  StickyNote,
  UserRound,
  X,
} from "lucide-react";
import {
  AUTHOR_MAX_LENGTH,
  NOTE_COLOR_OPTIONS,
  NOTE_MAX_LENGTH,
  NOTE_MIN_LENGTH,
  type Note,
  type NoteColorTheme,
} from "@/data/notesData";
import { createNote } from "@/app/notes/actions";

interface NotesBoardProps {
  /** Catatan dari database (dirender ulang server setelah kirim/refresh) */
  notes: Note[];
}

/** Interval cek catatan baru dari PC lain (ms) */
const AUTO_REFRESH_MS = 30_000;

type AuthorFilter = "Semua" | "Bernama" | "Anonim";

const FILTER_TABS: AuthorFilter[] = ["Semua", "Bernama", "Anonim"];

const THEME_STYLES: Record<
  NoteColorTheme,
  { card: string; pin: string; pinCore: string; swatch: string }
> = {
  krem: {
    card: "bg-[#FFF8E6] border-[#EADFA8]",
    pin: "bg-[#1D4ED8]",
    pinCore: "bg-[#FACC15]",
    swatch: "bg-[#FFF8E6] border-[#EADFA8]",
  },
  kuning: {
    card: "bg-[#FDF3A7] border-[#F3D54E]",
    pin: "bg-[#1D4ED8]",
    pinCore: "bg-white",
    swatch: "bg-[#FDF3A7] border-[#F3D54E]",
  },
  biru: {
    card: "bg-[#DCE8FD] border-[#B7CDF7]",
    pin: "bg-[#EAB308]",
    pinCore: "bg-[#1D4ED8]",
    swatch: "bg-[#DCE8FD] border-[#B7CDF7]",
  },
};

const NOTE_TILTS = [-1.6, -0.8, 0.6, 1.3, -0.3, 1.8];

/** Kemiringan stabil per catatan (tidak berubah saat filter/pencarian). */
function getTilt(id: number) {
  return NOTE_TILTS[Math.abs(id * 7) % NOTE_TILTS.length];
}

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** Format tanggal WIB yang sama persis di server & browser (aman untuk hidrasi). */
function formatDateWIB(iso: string, withTime = false) {
  const wib = new Date(Date.parse(iso) + 7 * 60 * 60 * 1000);
  const date = `${wib.getUTCDate()} ${MONTHS_ID[wib.getUTCMonth()]} ${wib.getUTCFullYear()}`;
  if (!withTime) return date;
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const mm = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${date}, ${hh}.${mm} WIB`;
}

function formatRelative(iso: string, nowMs: number) {
  const diffSec = (nowMs - Date.parse(iso)) / 1000;
  if (diffSec < 60) return "Baru saja";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} menit lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  if (diffSec < 7 * 86400) return `${Math.floor(diffSec / 86400)} hari lalu`;
  return formatDateWIB(iso);
}

// Jam "sekarang" dibaca lewat external store: server memakai null (tanggal
// absolut), browser memperbarui label relatif setiap 30 detik.
function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}
const getClockSnapshot = () => Math.floor(Date.now() / 30_000) * 30_000;
const getServerClockSnapshot = () => null;

export default function NotesBoard({ notes }: NotesBoardProps) {
  const router = useRouter();
  const [isSubmitting, startSubmit] = useTransition();

  // Form
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [sendAnonymous, setSendAnonymous] = useState(false);
  const [colorTheme, setColorTheme] = useState<NoteColorTheme>("krem");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [newestId, setNewestId] = useState<number | null>(null);
  const flashTimer = useRef<number | null>(null);

  // Filter papan
  const [authorFilter, setAuthorFilter] = useState<AuthorFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const nowMs = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    getServerClockSnapshot
  );

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, []);

  // Ambil catatan baru dari teman di PC lain secara berkala (hanya saat tab terlihat).
  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = window.setInterval(refreshIfVisible, AUTO_REFRESH_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [router]);

  const counts = useMemo(() => {
    const anon = notes.filter((n) => n.isAnonymous).length;
    return { Semua: notes.length, Bernama: notes.length - anon, Anonim: anon };
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesAuthor =
        authorFilter === "Semua" ||
        (authorFilter === "Anonim" ? note.isAnonymous : !note.isAnonymous);
      const matchesQuery =
        query === "" ||
        note.content.toLowerCase().includes(query) ||
        (note.authorName ?? "anonim").toLowerCase().includes(query);
      return matchesAuthor && matchesQuery;
    });
  }, [notes, authorFilter, searchQuery]);

  const trimmedLength = content.trim().length;
  const isAnonymousResult = sendAnonymous || authorName.trim() === "";
  const counterTone =
    content.length >= NOTE_MAX_LENGTH
      ? "text-red-600"
      : content.length >= NOTE_MAX_LENGTH - 40
        ? "text-amber-700"
        : "text-slate-500";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (content.trim().length < NOTE_MIN_LENGTH) {
      setError(`Catatan minimal ${NOTE_MIN_LENGTH} karakter, ya.`);
      return;
    }

    const payload = {
      content,
      authorName: authorName.slice(0, AUTHOR_MAX_LENGTH),
      isAnonymous: sendAnonymous,
      colorTheme,
    };

    startSubmit(async () => {
      const result = await createNote(payload);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      const { note } = result;
      setNewestId(note.id);
      setContent("");
      setError(null);

      // Pastikan catatan baru langsung terlihat di bagian atas papan.
      setSearchQuery("");
      if (
        (authorFilter === "Anonim" && !note.isAnonymous) ||
        (authorFilter === "Bernama" && note.isAnonymous)
      ) {
        setAuthorFilter("Semua");
      }

      setFlash(
        note.isAnonymous
          ? "Catatanmu sudah ditempel di papan sebagai Anonim."
          : `Terima kasih, ${note.authorName}! Catatanmu sudah ditempel di papan.`
      );
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlash(null), 4000);
    });
  };

  const resetFilters = () => {
    setAuthorFilter("Semua");
    setSearchQuery("");
  };

  return (
    <section className="flex-1 bg-[#FCFBF0] py-10 sm:py-12">
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* ================= FORM KIRIM IDE ================= */}
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden rounded-3xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-[0_14px_32px_-16px_rgba(29,78,216,0.25)] sm:p-6"
          >
            <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-1.5">
              <div className="w-2/3 bg-[#1D4ED8]" />
              <div className="w-1/3 bg-[#FACC15]" />
            </div>

            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-b-2 border-[#12348C] bg-[#1D4ED8]">
                <Lightbulb className="h-5 w-5 text-[#FACC15]" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-[#1E293B]">
                  Tempel Ide Baru
                </h2>
                <p className="text-xs font-medium text-slate-600">
                  Ide, pertanyaan, atau pesan positif untuk semua.
                </p>
              </div>
            </div>

            {/* Isi catatan */}
            <label htmlFor="note-content" className="text-sm font-extrabold text-[#1E293B]">
              Isi Ide / Catatan
            </label>
            <textarea
              id="note-content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError(null);
              }}
              maxLength={NOTE_MAX_LENGTH}
              rows={5}
              placeholder="Contoh: Bagaimana kalau ada pojok tutorial Scratch untuk adik kelas 7?"
              aria-describedby="note-content-help"
              aria-invalid={error ? true : undefined}
              className="mt-2 w-full resize-none rounded-xl border border-[#EADFA8] bg-[#FCFBF0] px-3.5 py-3 text-sm font-medium leading-relaxed text-[#1E293B] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
            <div
              id="note-content-help"
              className="mt-1.5 flex items-center justify-between gap-2 text-xs"
            >
              <span className={error ? "font-bold text-red-600" : "text-slate-500"}>
                {error ?? `Minimal ${NOTE_MIN_LENGTH}, maksimal ${NOTE_MAX_LENGTH} karakter.`}
              </span>
              <span className={`shrink-0 font-mono font-semibold ${counterTone}`}>
                {content.length}/{NOTE_MAX_LENGTH}
              </span>
            </div>

            {/* Identitas pengirim */}
            <div className="mt-5">
              <label htmlFor="note-author" className="text-sm font-extrabold text-[#1E293B]">
                Nama <span className="font-semibold text-slate-500">(opsional)</span>
              </label>
              <div className="relative mt-2">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
                <input
                  id="note-author"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={AUTHOR_MAX_LENGTH}
                  disabled={sendAnonymous}
                  placeholder="Contoh: Kevin 8B"
                  autoComplete="off"
                  className="w-full rounded-xl border border-[#EADFA8] bg-[#FCFBF0] py-2.5 pl-10 pr-3 text-sm font-medium text-[#1E293B] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15] disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-[#EADFA8] bg-[#F7F3DF]/70 px-3.5 py-2.5 transition-colors hover:border-[#1D4ED8]">
                <input
                  type="checkbox"
                  checked={sendAnonymous}
                  onChange={(e) => setSendAnonymous(e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="relative h-5 w-9 shrink-0 rounded-full bg-slate-300 transition-colors peer-checked:bg-[#1D4ED8] peer-focus-visible:ring-2 peer-focus-visible:ring-[#FACC15] peer-focus-visible:ring-offset-2 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
                />
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#1E293B]">
                  <HatGlasses className="h-4 w-4 text-[#1D4ED8]" />
                  Kirim sebagai Anonim
                </span>
              </label>
              <p className="mt-1.5 text-xs text-slate-500">
                Akan tampil sebagai{" "}
                <span className="font-extrabold text-[#1D4ED8]">
                  {isAnonymousResult ? "Anonim" : authorName.trim()}
                </span>
              </p>
            </div>

            {/* Pilihan warna kartu */}
            <fieldset className="mt-5">
              <legend className="flex items-center gap-1.5 text-sm font-extrabold text-[#1E293B]">
                <Palette className="h-4 w-4 text-[#1D4ED8]" />
                Warna Kartu
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {NOTE_COLOR_OPTIONS.map((option) => {
                  const selected = colorTheme === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-center text-[11px] font-bold leading-tight transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#FACC15] ${
                        selected
                          ? "border-[#1D4ED8] bg-white text-[#1D4ED8] shadow-[0_3px_0_0_#1D4ED8]"
                          : "border-[#EADFA8] bg-[#FCFBF0] text-slate-700 hover:border-[#1D4ED8]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="note-color"
                        value={option.value}
                        checked={selected}
                        onChange={() => setColorTheme(option.value)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`h-7 w-full rounded-md border ${THEME_STYLES[option.value].swatch}`}
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              className="btn-3d-blue mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#FFFDF7] disabled:opacity-60"
              disabled={trimmedLength === 0 || isSubmitting}
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin text-[#FACC15]" />
              ) : (
                <Send className="h-4 w-4 text-[#FACC15]" />
              )}
              {isSubmitting ? "Menempel..." : "Tempel ke Papan"}
            </button>

            <div aria-live="polite" className="min-h-0">
              {flash && (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800">
                  <CircleCheck className="mt-px h-4 w-4 shrink-0" />
                  {flash}
                </p>
              )}
            </div>

            <ul className="mt-5 space-y-1.5 rounded-xl bg-[#FEF9C3]/70 p-3.5 text-xs leading-relaxed text-slate-700 ring-1 ring-[#EAB308]/40">
              <li>• Gunakan bahasa yang sopan dan saling menghargai.</li>
              <li>• Jangan menulis data pribadi (alamat, nomor HP, kata sandi).</li>
              <li>• Catatan yang kurang pantas dapat dihapus oleh guru.</li>
            </ul>
          </form>
        </div>

        {/* ================= PAPAN CATATAN ================= */}
        <div className="lg:col-span-8">
          {/* Filter & pencarian */}
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-3.5 shadow-[0_8px_24px_-12px_rgba(29,78,216,0.12)] sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Filter pengirim catatan" className="flex flex-wrap gap-2">
              {FILTER_TABS.map((tab) => {
                const active = authorFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAuthorFilter(tab)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                      active
                        ? "border-b-2 border-[#12348C] bg-[#1D4ED8] text-white"
                        : "border border-[#EADFA8] bg-[#F7F3DF] text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                    }`}
                  >
                    {tab}
                    <span
                      className={`rounded-full px-1.5 py-px text-[10px] ${
                        active ? "bg-[#FACC15] text-[#1E293B]" : "bg-white text-slate-600"
                      }`}
                    >
                      {counts[tab]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kata di catatan..."
                aria-label="Cari kata kunci di catatan"
                className="w-full rounded-xl border border-[#EADFA8] bg-[#FCFBF0] py-2.5 pl-10 pr-9 text-sm font-medium text-[#1E293B] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-[#F7F3DF] hover:text-[#1E293B]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <p>
              Menampilkan{" "}
              <span className="font-extrabold text-[#1D4ED8]">{filteredNotes.length}</span>{" "}
              dari {notes.length} catatan
            </p>
            {(authorFilter !== "Semua" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-bold text-[#1D4ED8] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>

          {/* Papan bertekstur titik */}
          <div className="rounded-3xl border border-[#EADFA8] bg-[#F7F3DF] bg-[radial-gradient(#E4D9A4_1px,transparent_1px)] p-4 [background-size:18px_18px] sm:p-6">
            {filteredNotes.length > 0 ? (
              <ul className="grid items-start gap-x-5 gap-y-7 pt-2 sm:grid-cols-2 xl:grid-cols-3">
                {filteredNotes.map((note) => {
                  const theme = THEME_STYLES[note.colorTheme];
                  const isNewest = note.id === newestId;
                  return (
                    <li key={note.id}>
                      <article
                        style={{ "--tilt": `${getTilt(note.id)}deg` } as CSSProperties}
                        className={`sticky-note rounded-lg border px-5 pb-4 pt-7 text-[#1E293B] ${theme.card} ${
                          isNewest ? "note-pop" : ""
                        }`}
                      >
                        {/* Pin dekoratif */}
                        <span
                          aria-hidden="true"
                          className={`absolute left-1/2 top-2 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full shadow-[0_2px_3px_rgba(15,23,42,0.35)] ${theme.pin}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.pinCore}`} />
                        </span>

                        {isNewest && (
                          <span className="absolute right-3 top-2.5 rounded-full bg-[#1D4ED8] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            Baru
                          </span>
                        )}

                        <p className="whitespace-pre-line break-words text-[15px] font-medium leading-relaxed">
                          {note.content}
                        </p>

                        <footer className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-slate-900/15 pt-3 text-xs">
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-extrabold">
                            {note.isAnonymous ? (
                              <HatGlasses className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            ) : (
                              <UserRound className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                            )}
                            <span
                              className={`truncate ${note.isAnonymous ? "italic text-slate-600" : ""}`}
                            >
                              {note.isAnonymous ? "Anonim" : note.authorName}
                            </span>
                          </span>
                          <time
                            dateTime={note.createdAt}
                            title={formatDateWIB(note.createdAt, true)}
                            className="shrink-0 font-semibold text-slate-600"
                          >
                            {nowMs === null
                              ? formatDateWIB(note.createdAt)
                              : formatRelative(note.createdAt, nowMs)}
                          </time>
                        </footer>
                      </article>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#EADFA8] bg-[#FFFDF7] p-10 text-center">
                <StickyNote className="mx-auto h-9 w-9 text-[#EAB308]" />
                <p className="mt-3 text-base font-extrabold text-[#1E293B]">
                  {notes.length === 0 ? "Papan masih kosong" : "Catatan tidak ditemukan"}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">
                  {notes.length === 0
                    ? "Jadilah yang pertama menempelkan ide di papan ini!"
                    : "Coba kata kunci lain atau tampilkan semua catatan."}
                </p>
                {notes.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="btn-3d-yellow mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#1E293B] hover:bg-[#EAB308]"
                  >
                    <RotateCcw className="h-4 w-4 text-[#1D4ED8]" />
                    Tampilkan Semua Catatan
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
