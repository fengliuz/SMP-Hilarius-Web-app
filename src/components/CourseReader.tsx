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
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Info,
  Laptop,
  Lightbulb,
  Link2,
  PartyPopper,
  Target,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { getGradeBadgeStyle } from "@/components/CourseCard";
import QuizSection from "@/components/QuizSection";
import {
  getDurationLabel,
  getGradeLabel,
  type ChapterCallout,
  type Course,
} from "@/data/courseTypes";
import Image from "next/image";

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
    default:
      return {
        container: "border-[#1D4ED8]/40 bg-blue-50/75 text-[#1E293B]",
        icon: Info,
        iconColor: "text-[#1D4ED8]",
      };
  }
}

function getHostDisplay(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return url;
  }
}

/** Jika URL berasal dari /embed/<id> YouTube, arahkan redirect tab baru ke halaman watch agar tidak error embed saat dibuka langsung. */
function resolveRedirectUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]+)/);
      if (embedMatch?.[1]) {
        return `https://www.youtube.com/watch?v=${embedMatch[1]}`;
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export default function CourseReader({ course }: CourseReaderProps) {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [readChapterIds, setReadChapterIds] = useState<string[]>([]);

  const chapters = course.chapters;
  const totalChapters = chapters.length;
  const hasChapters = totalChapters > 0;
  const hasQuiz = course.quizQuestions.length > 0;
  const hasFiles = course.practiceFiles.length > 0;
  const hasObjectives = course.learningObjectives.length > 0;
  const hasSoftware = course.softwareUsed.length > 0;
  const duration = getDurationLabel(course);

  const activeChapter = hasChapters ? chapters[Math.min(activeChapterIndex, totalChapters - 1)] : null;
  const isCurrentRead = activeChapter ? readChapterIds.includes(activeChapter.id) : false;
  const readCount = readChapterIds.length;
  const progressPercent = hasChapters ? Math.round((readCount / totalChapters) * 100) : 0;
  const allRead = hasChapters && readCount >= totalChapters;

  const toggleReadChapter = (chapterId: string) => {
    setReadChapterIds((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId]
    );
  };

  const markRead = (chapterId: string) => {
    setReadChapterIds((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
  };

  const goToChapter = (index: number) => {
    setActiveChapterIndex(index);
    document.getElementById("isi-bab")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const paragraphs = (activeChapter?.content ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const linkCount = course.practiceFiles.filter((f) => f.isLink || /^https?:\/\//i.test(f.url)).length;
  const downloadCount = course.practiceFiles.length - linkCount;
  const activeEmbedRedirectUrl = activeChapter?.embedUrl
    ? resolveRedirectUrl(activeChapter.embedUrl)
    : "";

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

        {hasQuiz && (
          <a
            href="#kuis-latihan"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FEF9C3] px-3.5 py-2 text-xs font-extrabold text-[#1E293B] ring-1 ring-[#EAB308] transition-colors hover:bg-[#FACC15]"
          >
            <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
            <span>Lompat ke Kuis Latihan ({course.quizQuestions.length} Soal)</span>
          </a>
        )}
      </div>

      <div className={`grid items-start gap-8 ${hasChapters ? "lg:grid-cols-12" : ""}`}>
        {/* KOLOM KIRI: Navigasi Daftar Bab (hanya jika ada bab) */}
        {hasChapters && (
          <aside aria-label="Navigasi Bab Materi" className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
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

                <div className="mb-5 space-y-1.5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F3DF] ring-1 ring-[#EADFA8]">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-[#1D4ED8] to-[#FACC15] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-slate-600">
                    Tandai bab yang sudah selesai kamu baca untuk mencatat progres belajarmu sendiri.
                  </p>
                </div>

                <nav className="space-y-2">
                  {chapters.map((chapter, index) => {
                    const isActive = activeChapter?.id === chapter.id;
                    const isRead = readChapterIds.includes(chapter.id);
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => goToChapter(index)}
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
                          {isRead ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-extrabold leading-snug sm:text-sm ${
                              isActive ? "text-[#1D4ED8]" : "text-[#1E293B]"
                            }`}
                          >
                            {chapter.title || `Bab ${index + 1}`}
                          </p>
                          {(chapter.durationMinutes || isRead) && (
                            <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                              {chapter.durationMinutes ? (
                                <>
                                  <Clock className="h-3 w-3" />
                                  <span>{chapter.durationMinutes} menit</span>
                                </>
                              ) : null}
                              {isRead && (
                                <span className="ml-1 font-bold text-emerald-700">Â· Sudah dibaca</span>
                              )}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            {hasFiles && (
              <div className="rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-xs">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#1E293B]">
                  {downloadCount === 0 ? (
                    <Link2 className="h-4 w-4 text-[#1D4ED8]" />
                  ) : (
                    <FileText className="h-4 w-4 text-[#1D4ED8]" />
                  )}
                  <span>
                    {downloadCount === 0
                      ? "Tautan Referensi"
                      : linkCount === 0
                        ? "Berkas Praktikum"
                        : "Berkas & Tautan"}
                  </span>
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {downloadCount > 0 && linkCount > 0
                    ? `${downloadCount} file dan ${linkCount} tautan pendukung siap digunakan.`
                    : downloadCount === 0
                      ? `${linkCount} tautan referensi siap dibuka di tab baru.`
                      : `${downloadCount} file siap diunduh untuk dikerjakan di aplikasi lab.`}
                </p>
                <a
                  href="#file-praktikum"
                  className="btn-3d-yellow mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] sm:text-sm"
                >
                  {downloadCount === 0 ? (
                    <ExternalLink className="h-4 w-4 text-[#1D4ED8]" />
                  ) : (
                    <Download className="h-4 w-4 text-[#1D4ED8]" />
                  )}
                  <span>
                    {downloadCount === 0
                      ? "Lihat Tautan Referensi"
                      : linkCount === 0
                        ? "Lihat File Praktikum"
                        : "Lihat Berkas & Tautan"}
                  </span>
                </a>
              </div>
            )}
          </aside>
        )}

        {/* KOLOM KANAN: Header + Isi Bab + File + Kuis */}
        <div className={`space-y-8 ${hasChapters ? "lg:col-span-8" : "mx-auto w-full max-w-4xl"}`}>
          <header className="overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] shadow-[0_12px_30px_-14px_rgba(29,78,216,0.16)]">
            <div className="h-2 w-full bg-linear-to-r from-[#1D4ED8] via-[#1D4ED8] to-[#FACC15]" />
            <div className="p-5 sm:p-7">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${getGradeBadgeStyle(course.grade)}`}>
                  {getGradeLabel(course.grade)}
                </span>
                {course.category && (
                  <span className="rounded-full bg-[#F7F3DF] px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#EADFA8]">
                    {course.category}
                  </span>
                )}
                {duration && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {duration}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold leading-tight text-[#1E293B] sm:text-3xl">{course.title}</h1>

              {course.summary && (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {course.summary}
                </p>
              )}

              {(hasObjectives || hasSoftware) && (
                <div
                  className={`mt-6 grid gap-4 border-t border-[#EADFA8] pt-5 ${
                    hasObjectives && hasSoftware ? "sm:grid-cols-2" : ""
                  }`}
                >
                  {hasObjectives && (
                    <div className="rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-4">
                      <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                        <Target className="h-4 w-4 text-[#EAB308]" />
                        <span>Tujuan Belajar</span>
                      </h2>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                        {course.learningObjectives.map((obj, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {hasSoftware && (
                    <div className="rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-4">
                      <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                        <Laptop className="h-4 w-4 text-[#EAB308]" />
                        <span>Perangkat Lunak</span>
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {course.softwareUsed.map((sw, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-[#EADFA8] bg-[#FFFDF7] px-2.5 py-1 text-xs font-bold text-[#1E293B]"
                          >
                            {sw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>

          {!hasChapters && !hasFiles && !hasQuiz && (
            <div className="rounded-2xl border border-dashed border-[#EADFA8] bg-[#FFFDF7] p-8 text-center">
              <BookOpen className="mx-auto h-9 w-9 text-[#EAB308]" />
              <p className="mt-3 font-extrabold text-[#1E293B]">Isi materi sedang disiapkan</p>
              <p className="mt-1 text-sm text-slate-600">Bapak/Ibu guru akan segera menambahkan bab dan latihannya.</p>
            </div>
          )}

          {/* Konten Bab Aktif */}
          {activeChapter && (
            <article
              id="isi-bab"
              className="scroll-mt-24 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-[0_12px_30px_-14px_rgba(29,78,216,0.14)] sm:p-7"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#EADFA8] pb-5 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-block rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]">
                    Bab {activeChapterIndex + 1} dari {totalChapters}
                    {activeChapter.durationMinutes ? ` Â· ${activeChapter.durationMinutes} menit` : ""}
                  </span>
                  <h2 className="mt-2.5 text-xl font-extrabold text-[#1E293B] sm:text-2xl">
                    {activeChapter.title || `Bab ${activeChapterIndex + 1}`}
                  </h2>
                  {activeChapter.summary && (
                    <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">{activeChapter.summary}</p>
                  )}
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
                  <CheckCircle2 className={`h-4 w-4 ${isCurrentRead ? "text-emerald-600" : "text-slate-400"}`} />
                  <span>{isCurrentRead ? "Sudah Dibaca" : "Tandai Sudah Dibaca"}</span>
                </button>
              </div>

              {/* Gambar Ilustrasi Artikel */}
              {activeChapter.imageUrl && (
                <figure className="mt-6 overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FCFBF0] shadow-xs">
                  <div className="flex items-center justify-center bg-[#F7F3DF]/60 p-2 sm:p-3">
                  {/* eslint-disable-next-line */}
                    <img
                      width={100}
                      height={100}
                      src={activeChapter.imageUrl}
                      alt={activeChapter.imageAlt || activeChapter.imageCaption || activeChapter.title || "Ilustrasi materi"}
                      className="max-h-[420px] w-full rounded-xl object-contain"
                    />
                  </div>
                  {activeChapter.imageCaption && (
                    <figcaption className="border-t border-[#EADFA8] bg-[#FFFDF7] px-4 py-2.5 text-center text-xs font-medium text-slate-600">
                      {activeChapter.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              {paragraphs.length > 0 && (
                <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#1E293B] sm:text-base sm:leading-7">
                  {paragraphs.map((paragraph, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {/* Slot Iframe / Kartu Pratinjau Link Redirect ke Tab Baru (1x klik langsung buka tab baru) */}
              {activeChapter.embedUrl && (
                <a
                  href={activeEmbedRedirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buka ${activeChapter.embedTitle || "tautan interaktif"} di tab baru`}
                  className="group mt-6 block overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FCFBF0] shadow-[0_10px_24px_-14px_rgba(29,78,216,0.2)] transition-all hover:border-[#1D4ED8]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADFA8] bg-linear-to-r from-[#1D4ED8] to-[#1E40AF] px-4 py-2.5 text-white">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FACC15] text-[#1E293B]">
                        <Globe className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold sm:text-sm">
                          {activeChapter.embedTitle || "Pratinjau Tautan Interaktif"}
                        </p>
                        <p className="truncate text-[11px] text-blue-100">
                          {getHostDisplay(activeEmbedRedirectUrl)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#FACC15] px-3 py-1.5 text-xs font-extrabold text-[#1E293B] transition-colors group-hover:bg-[#EAB308]">
                      <span>Buka di Tab Baru</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="relative aspect-video w-full overflow-hidden bg-white">
                    <iframe
                      src={activeChapter.embedUrl}
                      title={activeChapter.embedTitle || "Pratinjau tautan materi"}
                      loading="lazy"
                      tabIndex={-1}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      className="pointer-events-none h-full w-full border-0"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent p-3.5">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-1.5 text-xs font-extrabold text-white shadow-lg ring-2 ring-[#FACC15]">
                        <ExternalLink className="h-3.5 w-3.5 text-[#FACC15]" />
                        <span>Klik bingkai untuk membuka di tab baru</span>
                      </span>
                    </div>
                  </div>

                  {activeChapter.embedCaption && (
                    <p className="border-t border-[#EADFA8] bg-[#FFFDF7] px-4 py-2.5 text-xs font-medium text-slate-600">
                      {activeChapter.embedCaption}
                    </p>
                  )}
                </a>
              )}

              {activeChapter.codeSnippet && (
                <CodeBlock
                  code={activeChapter.codeSnippet}
                  codeLanguage={activeChapter.codeLanguage}
                  title={activeChapter.codeTitle}
                  caption={activeChapter.codeCaption}
                />
              )}

              {activeChapter.callout &&
                (() => {
                  const cfg = getCalloutConfig(activeChapter.callout.type);
                  const CalloutIcon = cfg.icon;
                  return (
                    <div className={`mt-6 rounded-2xl border p-4 sm:p-5 ${cfg.container}`}>
                      <div className="flex items-start gap-3">
                        <CalloutIcon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
                        <div>
                          {activeChapter.callout.title && (
                            <h3 className="text-sm font-extrabold">{activeChapter.callout.title}</h3>
                          )}
                          {activeChapter.callout.content && (
                            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed sm:text-sm">
                              {activeChapter.callout.content}
                            </p>
                          )}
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
                  onClick={() => goToChapter(Math.max(0, activeChapterIndex - 1))}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2.5 text-xs font-extrabold text-[#1E293B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Bab Sebelumnya</span>
                </button>

                {activeChapterIndex < totalChapters - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      markRead(activeChapter.id);
                      goToChapter(activeChapterIndex + 1);
                    }}
                    className="btn-3d-blue inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] sm:text-sm"
                  >
                    <span>Lanjut ke Bab {activeChapterIndex + 2}</span>
                    <ArrowRight className="h-4 w-4 text-[#FACC15]" />
                  </button>
                ) : hasQuiz ? (
                  <a
                    href="#kuis-latihan"
                    onClick={() => markRead(activeChapter.id)}
                    className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] sm:text-sm"
                  >
                    <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
                    <span>Kerjakan Kuis Latihan</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => markRead(activeChapter.id)}
                    className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] sm:text-sm"
                  >
                    <PartyPopper className="h-4 w-4 text-[#1D4ED8]" />
                    <span>{allRead ? "Materi Selesai!" : "Selesai Membaca"}</span>
                  </button>
                )}
              </div>
            </article>
          )}

          {/* Daftar File & Tautan Praktikum */}
          {hasFiles && (
            <section
              id="file-praktikum"
              className="scroll-mt-24 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-xs sm:p-6"
            >
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#1E293B]">
                {downloadCount === 0 ? (
                  <Link2 className="h-5 w-5 text-[#1D4ED8]" />
                ) : (
                  <FileText className="h-5 w-5 text-[#1D4ED8]" />
                )}
                <span>
                  {downloadCount === 0
                    ? "Tautan Referensi Pendukung"
                    : linkCount === 0
                      ? "File Praktikum Pendukung"
                      : "File & Tautan Pendukung"}
                </span>
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                {downloadCount === 0
                  ? "Klik tautan di bawah untuk membuka sumber belajar di tab baru."
                  : "Unduh file praktikum atau buka tautan referensi pendukung untuk memulai latihan."}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.practiceFiles.map((file) => {
                  const isLinkItem = Boolean(file.isLink || /^https?:\/\//i.test(file.url));
                  if (isLinkItem) {
                    return (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-3.5 transition-colors hover:border-[#1D4ED8] hover:bg-[#FFFDF7]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-[#1D4ED8] ring-1 ring-[#1D4ED8]/25">
                              <Link2 className="h-3 w-3" />
                              <span>TAUTAN</span>
                            </span>
                            <span className="truncate text-[11px] font-semibold text-slate-500">
                              {getHostDisplay(file.url)}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs font-extrabold text-[#1E293B] group-hover:text-[#1D4ED8]">
                            {file.title}
                          </p>
                          {file.description && (
                            <p className="mt-0.5 text-[11px] text-slate-600">{file.description}</p>
                          )}
                        </div>
                        <span
                          aria-hidden
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EADFA8] bg-[#FFFDF7] text-[#1D4ED8] transition-colors group-hover:border-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </span>
                      </a>
                    );
                  }

                  return (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFA8] bg-[#FCFBF0] p-3.5"
                    >
                      <div className="min-w-0">
                        {(file.fileType || file.fileSize) && (
                          <div className="flex items-center gap-2">
                            {file.fileType && (
                              <span className="rounded-md bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]/60">
                                {file.fileType}
                              </span>
                            )}
                            {file.fileSize && (
                              <span className="text-[11px] font-semibold text-slate-500">{file.fileSize}</span>
                            )}
                          </div>
                        )}
                        <p className="mt-1 truncate text-xs font-extrabold text-[#1E293B]">{file.title}</p>
                        {file.description && (
                          <p className="mt-0.5 text-[11px] text-slate-600">{file.description}</p>
                        )}
                      </div>
                      <a
                        href={file.url}
                        download={file.fileName ?? true}
                        aria-label={`Unduh ${file.fileName ?? file.title}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EADFA8] bg-[#FFFDF7] text-[#1D4ED8] transition-colors hover:border-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {hasQuiz && <QuizSection questions={course.quizQuestions} courseTitle={course.title} />}
        </div>
      </div>
    </div>
  );
}
