"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  EyeOff,
  FileText,
  HelpCircle,
  Layers,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { deleteCourse } from "@/app/admin/materi/actions";
import { getGradeLabel, type Course } from "@/data/courseTypes";

const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function formatDateWIB(iso: string) {
  const d = new Date(Date.parse(iso) + 7 * 60 * 60 * 1000);
  return `${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export default function AdminCourseList({ courses }: { courses: Course[] }) {
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      [c.title, c.category ?? "", c.grade ?? "", c.summary ?? ""].some((v) => v.toLowerCase().includes(q))
    );
  }, [courses, query]);

  const handleDelete = (course: Course) => {
    if (!window.confirm(`Hapus materi "${course.title}" secara permanen?\n\nBab, kuis, dan daftar file di dalamnya ikut terhapus.`)) {
      return;
    }
    setPendingId(course.id);
    startTransition(async () => {
      const result = await deleteCourse(course.id);
      setPendingId(null);
      setMessage(
        result.ok
          ? { tone: "ok", text: `Materi "${course.title}" sudah dihapus.` }
          : { tone: "error", text: result.error ?? "Materi gagal dihapus." }
      );
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, kelas, kategori..."
            aria-label="Cari materi"
            className="w-full rounded-xl border border-[#EADFA8] bg-[#FFFDF7] py-2.5 pl-10 pr-9 text-sm font-medium text-[#1E293B] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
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
        <Link
          href="/admin/materi/baru"
          className="btn-3d-blue inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
        >
          <Plus className="h-4 w-4 text-[#FACC15]" />
          Buat Materi Baru
        </Link>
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

      {filtered.length > 0 ? (
        <ul className="divide-y divide-[#EADFA8] overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]">
          {filtered.map((course) => {
            const deleting = isPending && pendingId === course.id;
            return (
              <li
                key={course.id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 ${deleting ? "opacity-50" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F7F3DF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E293B] ring-1 ring-[#EADFA8]">
                      {getGradeLabel(course.grade)}
                    </span>
                    {!course.isPublished && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-700">
                        <EyeOff className="h-3 w-3" />
                        Draf
                      </span>
                    )}
                    {course.isPopular && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900 ring-1 ring-[#EAB308]/60">
                        <Star className="h-3 w-3" />
                        Pilihan
                      </span>
                    )}
                    {course.category && (
                      <span className="text-xs font-bold text-[#1D4ED8]">{course.category}</span>
                    )}
                  </div>
                  <Link
                    href={`/admin/materi/${course.id}`}
                    className="mt-1.5 block truncate text-base font-extrabold text-[#1E293B] hover:text-[#1D4ED8]"
                  >
                    {course.title}
                  </Link>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> {course.chapters.length} bab
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="h-3.5 w-3.5" /> {course.quizQuestions.length} soal
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> {course.practiceFiles.length} file
                    </span>
                    <span>Diubah {formatDateWIB(course.updatedAt)}</span>
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/admin/materi/${course.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-3.5 py-2 text-xs font-bold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Ubah
                  </Link>
                  {course.isPublished && (
                    <Link
                      href={`/materi/${course.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-3.5 py-2 text-xs font-bold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Lihat
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(course)}
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:border-red-400 hover:bg-red-100 disabled:opacity-60"
                  >
                    {deleting ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    Hapus
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#EADFA8] bg-[#FFFDF7] p-10 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-[#EAB308]" />
          <p className="mt-3 font-extrabold text-[#1E293B]">
            {courses.length === 0 ? "Belum ada materi" : "Tidak ada materi yang cocok"}
          </p>
          {courses.length === 0 && (
            <p className="mt-1 text-sm text-slate-600">Klik &ldquo;Buat Materi Baru&rdquo; untuk mulai.</p>
          )}
        </div>
      )}
    </div>
  );
}
