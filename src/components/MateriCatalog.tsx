"use client";

import { useMemo, useState } from "react";
import { BookOpen, RotateCcw, Search, X } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import type { Course, GradeLevel } from "@/data/courseTypes";
import CodeHelix3D from "@/components/3d/CodeHelix3D";

interface MateriCatalogProps {
  courses: Course[];
}

type GradeFilter = "Semua" | GradeLevel;

const GRADE_TABS: GradeFilter[] = ["Semua", "Kelas 7", "Kelas 8", "Kelas 9"];

export default function MateriCatalog({ courses }: MateriCatalogProps) {
  const [selectedGrade, setSelectedGrade] = useState<GradeFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesGrade =
        selectedGrade === "Semua" || course.grade === selectedGrade;
      const matchesQuery =
        query === "" ||
        course.title.toLowerCase().includes(query) ||
        (course.summary ?? "").toLowerCase().includes(query) ||
        (course.category ?? "").toLowerCase().includes(query);
      return matchesGrade && matchesQuery;
    });
  }, [courses, selectedGrade, searchQuery]);

  const handleReset = () => {
    setSelectedGrade("Semua");
    setSearchQuery("");
  };

  return (
    <>
      {/* Header Halaman Katalog */}
      <section className="border-b-4 border-[#EAB308] bg-linear-to-b from-[#FCFBF0] to-[#F7F3DF]">
        <div className="mx-auto max-w-7xl flex px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div>
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAB308] bg-[#FEF9C3] px-3.5 py-1 text-xs font-extrabold text-[#1E293B]">
                <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Kurikulum Informatika SMP</span>
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
                Katalog Materi{" "}
                <span className="relative inline-block text-[#1D4ED8]">
                  Pembelajaran
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FACC15]/80"
                  />
                </span>
              </h1>

              <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                Pilih materi sesuai jenjang kelas atau cari topik yang ingin
                kamu pelajari. Setiap materi dilengkapi bacaan per bab, contoh
                kode siap salin, berkas praktikum, dan kuis latihan mandiri.
              </p>
            </div>
            <div className="mt-7 flex h-1.5 w-full overflow-hidden rounded-full bg-[#EADFA8]">
              <div className="w-2/3 bg-[#1D4ED8]" />
              <div className="w-1/3 bg-[#FACC15]" />
            </div>
          </div>

          <CodeHelix3D />
          {/* Garis Aksen Biru-Kuning */}
        </div>
      </section>

      {/* Bar Filter & Pencarian + Grid Materi */}
      <section className="flex-1 bg-[#FCFBF0] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-4 shadow-[0_8px_24px_-12px_rgba(29,78,216,0.12)] lg:flex-row lg:items-center">
            {/* Tab Filter Jenjang */}
            <div
              role="tablist"
              aria-label="Filter Jenjang Kelas"
              className="flex flex-wrap items-center gap-2"
            >
              {GRADE_TABS.map((grade) => {
                const isActive = selectedGrade === grade;
                return (
                  <button
                    key={grade}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedGrade(grade)}
                    className={`rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                      isActive
                        ? "border-b-2 border-[#12348C] bg-[#1D4ED8] text-white shadow-xs"
                        : "border border-[#EADFA8] bg-[#F7F3DF] text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                    }`}
                  >
                    {grade === "Semua" ? (
                      <span>Semua Jenjang</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
                        )}
                        {grade}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Pencarian Judul Materi */}
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D4ED8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau topik materi..."
                aria-label="Cari judul materi"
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

          {/* Info Jumlah Hasil */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <p>
              Menampilkan{" "}
              <span className="font-extrabold text-[#1D4ED8]">
                {filteredCourses.length}
              </span>{" "}
              materi
              {selectedGrade !== "Semua" ? ` untuk ${selectedGrade}` : ""}
              {searchQuery.trim()
                ? ` dengan kata kunci "${searchQuery.trim()}"`
                : ""}
            </p>
            {(selectedGrade !== "Semua" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 font-bold text-[#1D4ED8] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          {/* Grid Kartu Materi */}
          {filteredCourses.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-10 text-center shadow-xs">
              <p className="text-base font-extrabold text-[#1E293B]">
                Materi tidak ditemukan
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                Coba ubah kata kunci pencarian atau pilih tab &ldquo;Semua
                Jenjang&rdquo;.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-3d-yellow mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#1E293B] hover:bg-[#EAB308]"
              >
                <RotateCcw className="h-4 w-4 text-[#1D4ED8]" />
                <span>Tampilkan Semua Materi</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
