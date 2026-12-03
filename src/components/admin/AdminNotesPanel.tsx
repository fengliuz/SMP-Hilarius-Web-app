"use client";

import { useMemo, useState, useTransition } from "react";
import {
  HatGlasses,
  LoaderCircle,
  LogOut,
  Search,
  StickyNote,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { deleteNote, logoutAdmin } from "@/app/admin/actions";
import type { Note, NoteColorTheme } from "@/data/notesData";

interface AdminNotesPanelProps {
  notes: Note[];
}

const SWATCH: Record<NoteColorTheme, string> = {
  krem: "bg-[#FFF8E6] border-[#EADFA8]",
  kuning: "bg-[#FDF3A7] border-[#F3D54E]",
  biru: "bg-[#DCE8FD] border-[#B7CDF7]",
};

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function formatWIB(iso: string) {
  const d = new Date(Date.parse(iso) + 7 * 60 * 60 * 1000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}.${mm}`;
}

export default function AdminNotesPanel({ notes }: AdminNotesPanelProps) {
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.content.toLowerCase().includes(q) ||
        (n.authorName ?? "anonim").toLowerCase().includes(q)
    );
  }, [notes, query]);

  const anonCount = notes.filter((n) => n.isAnonymous).length;

  const handleDelete = (note: Note) => {
    const preview = note.content.length > 80 ? `${note.content.slice(0, 80)}…` : note.content;
    if (!window.confirm(`Hapus catatan ini secara permanen?\n\n"${preview}"`)) return;

    setPendingId(note.id);
    startTransition(async () => {
      const result = await deleteNote(note.id);
      setPendingId(null);
      setMessage(
        result.ok
          ? { tone: "ok", text: "Catatan berhasil dihapus dari papan." }
          : { tone: "error", text: result.error ?? "Catatan gagal dihapus." }
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Ringkasan & keluar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-4 shadow-[0_8px_24px_-12px_rgba(29,78,216,0.12)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-3 text-sm font-bold text-[#1E293B]">
          <span className="inline-flex items-center gap-2 rounded-xl bg-[#F7F3DF] px-3.5 py-2">
            <StickyNote className="h-4 w-4 text-[#1D4ED8]" />
            {notes.length} catatan
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-[#F7F3DF] px-3.5 py-2">
            <HatGlasses className="h-4 w-4 text-slate-500" />
            {anonCount} anonim
          </span>
        </div>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2 text-sm font-bold text-[#1E293B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </form>
      </div>

      {/* Pencarian */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari isi catatan atau nama pengirim..."
          aria-label="Cari catatan"
          className="w-full rounded-xl border border-[#EADFA8] bg-[#FFFDF7] py-3 pl-10 pr-9 text-sm font-medium text-[#1E293B] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus kata kunci pencarian"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-[#F7F3DF]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div aria-live="polite">
        {message && (
          <p
            className={`rounded-xl border px-4 py-2.5 text-sm font-bold ${
              message.tone === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </p>
        )}
      </div>

      {/* Daftar catatan */}
      {filtered.length > 0 ? (
        <ul className="divide-y divide-[#EADFA8] overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]">
          {filtered.map((note) => {
            const deleting = isPending && pendingId === note.id;
            return (
              <li
                key={note.id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-4 ${
                  deleting ? "opacity-50" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`hidden h-10 w-10 shrink-0 rounded-lg border sm:block ${SWATCH[note.colorTheme]}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#1E293B]">
                    {note.content}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      {note.isAnonymous ? (
                        <HatGlasses className="h-3.5 w-3.5" />
                      ) : (
                        <UserRound className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      )}
                      {note.isAnonymous ? "Anonim" : note.authorName}
                    </span>
                    <span>{formatWIB(note.createdAt)} WIB</span>
                    <span className="font-mono">#{note.id}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(note)}
                  disabled={isPending}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-400 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Hapus
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#EADFA8] bg-[#FFFDF7] p-8 text-center text-sm font-semibold text-slate-600">
          {notes.length === 0 ? "Belum ada catatan di papan." : "Tidak ada catatan yang cocok."}
        </p>
      )}
    </div>
  );
}
