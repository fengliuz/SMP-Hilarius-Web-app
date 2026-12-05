/**
 * Tipe materi (course) â€” aman dipakai di server maupun browser.
 *
 * Filosofinya fleksibel: hanya `title` yang wajib. Bab, kuis, file praktikum,
 * tujuan belajar, dll. boleh kosong, dan tampilan siswa menyesuaikan.
 */

export const GRADE_LEVELS = ["Kelas 7", "Kelas 8", "Kelas 9"] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];

export const CALLOUT_TYPES = ["info", "tip", "warning"] as const;
export type CalloutType = (typeof CALLOUT_TYPES)[number];

export interface ChapterCallout {
  type: CalloutType;
  title: string;
  content: string;
}

export interface Chapter {
  id: string;
  title: string;
  summary?: string;
  durationMinutes?: number | null;
  /** Teks materi. Baris kosong = paragraf baru. */
  content: string;
  /** Gambar ilustrasi untuk membantu membaca artikel materi. */
  imageUrl?: string;
  imageCaption?: string;
  imageAlt?: string;
  /** Slot embed / iframe interaktif yang langsung redirect ke tab baru saat diklik. */
  embedUrl?: string;
  embedTitle?: string;
  embedCaption?: string;
  callout?: ChapterCallout | null;
  codeTitle?: string;
  codeLanguage?: string;
  codeSnippet?: string;
  codeCaption?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface PracticeFile {
  id: string;
  title: string;
  url: string;
  isLink?: boolean;
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  description?: string;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  grade: GradeLevel | null;
  category: string | null;
  summary: string | null;
  estimatedMinutes: number | null;
  isPopular: boolean;
  isPublished: boolean;
  learningObjectives: string[];
  softwareUsed: string[];
  chapters: Chapter[];
  practiceFiles: PracticeFile[];
  quizQuestions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

/** Data yang dikirim editor admin saat menyimpan materi. */
export type CourseInput = Omit<Course, "id" | "createdAt" | "updatedAt">;

export const MAX_QUIZ_OPTIONS = 6;
export const MIN_QUIZ_OPTIONS = 2;

/** Label durasi: pakai estimasi materi, atau jumlah durasi bab bila kosong. */
export function getDurationLabel(course: Pick<Course, "estimatedMinutes" | "chapters">) {
  const minutes =
    course.estimatedMinutes ??
    course.chapters.reduce((total, ch) => total + (ch.durationMinutes ?? 0), 0);
  return minutes > 0 ? `${minutes} menit` : null;
}

export function getGradeLabel(grade: GradeLevel | null) {
  return grade ?? "Semua Kelas";
}
