import Link from "next/link";
import { ArrowRight, Clock, FileText, HelpCircle, Layers } from "lucide-react";
import type { Course, GradeLevel } from "@/data/mockData";

interface CourseCardProps {
  course: Course;
}

export function getGradeBadgeStyle(grade: GradeLevel) {
  switch (grade) {
    case "Kelas 7":
      return "bg-[#FACC15] text-[#1E293B] ring-1 ring-[#EAB308]";
    case "Kelas 8":
      return "bg-[#1D4ED8] text-white ring-1 ring-[#1D4ED8]";
    case "Kelas 9":
      return "bg-[#1E293B] text-[#FACC15] ring-1 ring-[#1E293B]";
  }
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <article className="card-3d group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]">
      <div>
        <div className="h-2 w-full bg-gradient-to-r from-[#1D4ED8] via-[#1D4ED8] to-[#FACC15]" />
        <div className="p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${getGradeBadgeStyle(
                course.grade
              )}`}
            >
              {course.grade}
            </span>
            <span className="text-xs font-bold text-[#1D4ED8]">
              {course.category}
            </span>
          </div>

          <h2 className="text-lg font-extrabold leading-snug text-[#1E293B] transition-colors group-hover:text-[#1D4ED8]">
            {course.title}
          </h2>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {course.summary}
          </p>
        </div>
      </div>

      <div className="space-y-4 border-t border-[#EADFA8] bg-[#F7F3DF]/55 p-5 sm:px-6">
        <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold text-[#1E293B]">
          <span className="col-span-2 inline-flex items-center gap-1.5 text-slate-700">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
            {course.duration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
            {course.chapters.length} Bab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" />
            {course.quizQuestions.length} Soal Latihan
          </span>
          {course.fileUrl && (
            <span className="col-span-2 inline-flex items-center gap-1.5 text-slate-700">
              <FileText className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" />
              Tersedia File Praktikum
            </span>
          )}
        </div>

        <Link
          href={`/materi/${course.slug}`}
          className="btn-3d-blue inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
        >
          <span>Mulai Pelajari</span>
          <ArrowRight className="h-4 w-4 text-[#FACC15]" />
        </Link>
      </div>
    </article>
  );
}
