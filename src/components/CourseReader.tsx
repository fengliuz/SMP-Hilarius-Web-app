"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  HelpCircle,
  Info,
  Laptop,
  Lightbulb,
  Target,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { getGradeBadgeStyle } from "@/components/CourseCard";
import QuizSection from "@/components/QuizSection";
import type { ChapterCallout, Course } from "@/data/mockData";

interface CourseReaderProps {
  course: Course;
}

function getCalloutConfig(type: ChapterCallout["type"]) {
  switch (type) {
    case "tip":
      return {
        container: "border-[#EAB308] bg-[#FEF9C3]/70 text-[#1E293B]",
        icon: Lightbulb,
        iconColor: "text-[#CA8A04]",
      };
    case "warning":
      return {
        container: "border-amber-400 bg-amber-50 text-amber-950",
        icon: AlertTriangle,
        iconColor: "text-amber-600",
      };
    case "info":
      return {
        container: "border-[#1D4ED8]/40 bg-blue-50/75 text-[#1E293B]",
        icon: Info,
        iconColor: "text-[#1D4ED8]",
      };
  }
}

export default function CourseReader({ course }: CourseReaderProps) {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [readChapterIds, setReadChapterIds] = useState<string[]>([]);

  const activeChapter = course.chapters[activeChapterIndex];
  const isCurrentRead = readChapterIds.includes(activeChapter.id);
  const readCount = readChapterIds.length;
  const totalChapters = course.chapters.length;
  const progressPercent =
    totalChapters > 0 ? Math.round((readCount / totalChapters) * 100) : 0;

  const toggleReadChapter = (chapterId: string) => {
    setReadChapterIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const markChapterReadAndGo = (nextIndex: number) => {
    setReadChapterIds((prev) =>
      prev.includes(activeChapter.id) ? prev : [...prev, activeChapter.id]
    );
    setActiveChapterIndex(nextIndex);
  };

  const paragraphs = activeChapter.content
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb Kembali */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/materi"
          className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#FFFDF7] px-3.5 py-2 text-xs font-bold text-[#1E293B] shadow-xs transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog Materi</span>
        </Link>

        <a
          href="#kuis-latihan"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FEF9C3] px-3.5 py-2 text-xs font-extrabold text-[#1E293B] ring-1 ring-[#EAB308] transition-colors hover:bg-[#FACC15]"
        >
          <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
          <span>Lompat ke Kuis Latihan ({course.quizQuestions.length} Soal)</span>
        </a>
      </div>

      {/* Layout 2 Kolom */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* KOLOM KIRI: Navigasi Daftar Bab */}
        <aside
          aria-label="Navigasi Bab Materi"
          className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
        >
          <div className="overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] shadow-[0_10px_28px_-12px_rgba(29,78,216,0.14)]">
            <div className="flex h-1.5 w-full">
              <div className="w-2/3 bg-[#1D4ED8]" />
              <div className="w-1/3 bg-[#FACC15]" />
            </div>

            <div className="p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                  <BookOpen className="h-4 w-4" />
                  <span>Daftar Bab</span>
                </h2>
                <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]/60">
                  {readCount}/{totalChapters} Selesai
                </span>
              </div>

              {/* Progres Baca Lokal */}
              <div className="mb-5 space-y-1.5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F3DF] ring-1 ring-[#EADFA8]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#FACC15] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[11px] font-medium text-slate-600">
                  Tandai bab yang sudah selesai kamu baca untuk mencatat progres
                  belajarmu sendiri.
                </p>
              </div>

              {/* List Bab */}
              <nav className="space-y-2">
                {course.chapters.map((chapter, index) => {
                  const isActive = index === activeChapterIndex;
                  const isRead = readChapterIds.includes(chapter.id);

                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => setActiveChapterIndex(index)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                        isActive
                          ? "border-[#1D4ED8] bg-[#F7F3DF] shadow-xs ring-1 ring-[#1D4ED8]/20"
                          : "border-[#EADFA8] bg-[#FCFBF0] hover:border-[#1D4ED8]/60 hover:bg-[#FFFDF7]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isRead
                            ? "bg-emerald-600 text-white"
                            : isActive
                            ? "bg-[#1D4ED8] text-[#FACC15]"
                            : "bg-[#FFFDF7] text-[#1E293B] ring-1 ring-[#EADFA8]"
                        }`}
                      >
                        {isRead ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          chapter.order
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-xs font-extrabold leading-snug sm:text-sm ${
                            isActive ? "text-[#1D4ED8]" : "text-[#1E293B]"
                          }`}
                        >
                          {chapter.title}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Clock className="h-3 w-3" />
                          <span>{chapter.durationMinutes} menit</span>
                          {isRead && (
                            <span className="ml-1 font-bold text-emerald-700">
                              · Sudah dibaca
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Kartu Ringkas Unduh File Praktikum di Sidebar */}
          {course.fileUrl && (
            <div className="rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-xs">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#1E293B]">
                <FileText className="h-4 w-4 text-[#1D4ED8]" />
                <span>Berkas Praktikum</span>
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Unduh lembar kerja atau starter kode untuk dikerjakan langsung
                di aplikasi lab.
              </p>
              <a
                href={course.fileUrl}
                download
                className="btn-3d-yellow mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] sm:text-sm"
              >
                <Download className="h-4 w-4 text-[#1D4ED8]" />
                <span>Unduh File Praktikum</span>
              </a>
            </div>
          )}
        </aside>

        {/* KOLOM KANAN: Area Baca Utama + File Praktikum + Kuis */}
        <div className="space-y-8 lg:col-span-8">
          {/* Header Materi */}
          <header className="overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] shadow-[0_12px_30px_-14px_rgba(29,78,216,0.16)]">
            <div className="h-2 w-full bg-gradient-to-r from-[#1D4ED8] via-[#1D4ED8] to-[#FACC15]" />
            <div className="p-5 sm:p-7">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${getGradeBadgeStyle(
                    course.grade
                  )}`}
                >
                  {course.grade}
                </span>
                <span className="rounded-full bg-[#F7F3DF] px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#EADFA8]">
                  {course.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  {course.duration}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold leading-tight text-[#1E293B] sm:text-3xl">
                {course.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {course.summary}
              </p>

              {/* Tujuan Pembelajaran & Aplikasi */}
              <div className="mt-6 grid gap-4 border-t border-[#EADFA8] pt-5 sm:grid-cols-2">
                <div className="rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-4">
                  <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                    <Target className="h-4 w-4 text-[#EAB308]" />
                    <span>Tujuan Belajar</span>
                  </h2>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                    {course.learningObjectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-4">
                  <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                    <Laptop className="h-4 w-4 text-[#EAB308]" />
                    <span>Perangkat Lunak</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {course.softwareUsed.map((sw) => (
                      <span
                        key={sw}
                        className="rounded-lg border border-[#EADFA8] bg-[#FFFDF7] px-2.5 py-1 text-xs font-bold text-[#1E293B]"
                      >
                        {sw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Konten Bab Aktif */}
          <article className="rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-[0_12px_30px_-14px_rgba(29,78,216,0.14)] sm:p-7">
            <div className="flex flex-col justify-between gap-4 border-b border-[#EADFA8] pb-5 sm:flex-row sm:items-center">
              <div>
                <span className="inline-block rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]">
                  Bab {activeChapter.order} dari {totalChapters} ·{" "}
                  {activeChapter.durationMinutes} menit
                </span>
                <h2 className="mt-2.5 text-xl font-extrabold text-[#1E293B] sm:text-2xl">
                  {activeChapter.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                  {activeChapter.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleReadChapter(activeChapter.id)}
                className={`inline-flex shrink-0 items-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:self-auto ${
                  isCurrentRead
                    ? "border border-emerald-400 bg-emerald-50 text-emerald-900"
                    : "border border-[#EADFA8] bg-[#F7F3DF] text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 ${
                    isCurrentRead ? "text-emerald-600" : "text-slate-400"
                  }`}
                />
                <span>
                  {isCurrentRead ? "Sudah Dibaca" : "Tandai Sudah Dibaca"}
                </span>
              </button>
            </div>

            {/* Paragraf Materi */}
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#1E293B] sm:text-base sm:leading-7">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Blok Kode Opsional */}
            {activeChapter.codeSnippet && (
              <CodeBlock
                code={activeChapter.codeSnippet}
                codeLanguage={activeChapter.codeLanguage}
                title={activeChapter.codeTitle}
                caption={activeChapter.codeCaption}
              />
            )}

            {/* Callout Opsional */}
            {activeChapter.callout &&
              (() => {
                const cfg = getCalloutConfig(activeChapter.callout.type);
                const CalloutIcon = cfg.icon;
                return (
                  <div
                    className={`mt-6 rounded-2xl border p-4 sm:p-5 ${cfg.container}`}
                  >
                    <div className="flex items-start gap-3">
                      <CalloutIcon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`}
                      />
                      <div>
                        <h3 className="text-sm font-extrabold">
                          {activeChapter.callout.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                          {activeChapter.callout.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* Navigasi Antar Bab */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EADFA8] pt-5">
              <button
                type="button"
                disabled={activeChapterIndex === 0}
                onClick={() =>
                  setActiveChapterIndex((prev) => Math.max(0, prev - 1))
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2.5 text-xs font-extrabold text-[#1E293B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Bab Sebelumnya</span>
              </button>

              {activeChapterIndex < totalChapters - 1 ? (
                <button
                  type="button"
                  onClick={() => markChapterReadAndGo(activeChapterIndex + 1)}
                  className="btn-3d-blue inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] sm:text-sm"
                >
                  <span>Lanjut ke Bab {activeChapterIndex + 2}</span>
                  <ArrowRight className="h-4 w-4 text-[#FACC15]" />
                </button>
              ) : (
                <a
                  href="#kuis-latihan"
                  onClick={() => {
                    if (!isCurrentRead) {
                      toggleReadChapter(activeChapter.id);
                    }
                  }}
                  className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] sm:text-sm"
                >
                  <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Kerjakan Kuis Latihan</span>
                </a>
              )}
            </div>
          </article>

          {/* Daftar File Praktikum (Jika fileUrl / practiceFiles tersedia) */}
          {(course.fileUrl || course.practiceFiles.length > 0) && (
            <section className="rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-xs sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#1E293B]">
                    <FileText className="h-5 w-5 text-[#1D4ED8]" />
                    <span>File Praktikum Pendukung</span>
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                    Simpan file praktikum ini ke folder kelasmu di PC lab
                    sebelum mulai mencoba latihan.
                  </p>
                </div>

                {course.fileUrl && (
                  <a
                    href={course.fileUrl}
                    download
                    className="btn-3d-blue inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] sm:text-sm"
                  >
                    <Download className="h-4 w-4 text-[#FACC15]" />
                    <span>Unduh File Praktikum</span>
                  </a>
                )}
              </div>

              {course.practiceFiles.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {course.practiceFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]/60">
                            {file.fileType}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {file.fileSize}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs font-extrabold text-[#1E293B]">
                          {file.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {file.description}
                        </p>
                      </div>

                      <a
                        href={file.url}
                        download={file.fileName}
                        aria-label={`Unduh ${file.fileName}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EADFA8] bg-[#FFFDF7] text-[#1D4ED8] transition-colors hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Kuis Latihan Mandiri */}
          <QuizSection
            questions={course.quizQuestions}
            courseTitle={course.title}
          />
        </div>
      </div>
    </div>
  );
}
