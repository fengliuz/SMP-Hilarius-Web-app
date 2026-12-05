/**
 * Normalisasi data materi dari editor admin (dan skrip seed).
 * Prinsipnya longgar: hanya judul yang wajib. Bagian yang kosong dibuang
 * dengan tenang alih-alih ditolak, supaya guru bebas menyusun materinya.
 */
import {
  CALLOUT_TYPES,
  GRADE_LEVELS,
  MAX_QUIZ_OPTIONS,
  MIN_QUIZ_OPTIONS,
  type CalloutType,
  type Chapter,
  type CourseInput,
  type GradeLevel,
  type PracticeFile,
  type QuizQuestion,
} from "@/data/courseTypes";

const LIMITS = {
  title: 160,
  slug: 80,
  short: 500,
  summary: 1_000,
  content: 100_000,
  code: 20_000,
  listItems: 50,
  chapters: 60,
  questions: 100,
  files: 40,
};

type Raw = Record<string, unknown>;

const asObject = (v: unknown): Raw => (typeof v === "object" && v !== null ? (v as Raw) : {});
const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

function optStr(v: unknown, max: number): string | undefined {
  const s = str(v, max);
  return s === "" ? undefined : s;
}

function optInt(v: unknown, max = 10_000): number | null {
  const n = typeof v === "string" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) return null;
  return Math.min(Math.round(n), max);
}

function id(v: unknown): string {
  const s = str(v, 64);
  return s || crypto.randomUUID();
}

function sanitizeSafeUrl(rawUrl: string): string | undefined {
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) return undefined;
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString();
      }
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function normalizeEmbedUrl(rawInput: unknown): string | undefined {
  const text = str(rawInput, 2_000);
  if (!text) return undefined;
  const iframeSrcMatch = text.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  const candidate = iframeSrcMatch ? iframeSrcMatch[1] : text;
  return sanitizeSafeUrl(candidate);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");
}

function stringList(v: unknown): string[] {
  const items = typeof v === "string" ? v.split("\n") : asArray(v);
  return items
    .map((item) => str(item, LIMITS.short))
    .filter(Boolean)
    .slice(0, LIMITS.listItems);
}

function chapter(raw: unknown): Chapter | null {
  const c = asObject(raw);
  const title = str(c.title, LIMITS.title);
  const content = str(c.content, LIMITS.content);
  const codeSnippet =
    typeof c.codeSnippet === "string"
      ? c.codeSnippet.replace(/\r\n/g, "\n").replace(/\s+$/, "").slice(0, LIMITS.code)
      : "";
  const imageUrl = sanitizeSafeUrl(str(c.imageUrl, 1_000));
  const imageCaption = imageUrl ? optStr(c.imageCaption, LIMITS.short) : undefined;
  const imageAlt = imageUrl
    ? optStr(c.imageAlt, LIMITS.short) ?? imageCaption ?? (title || "Ilustrasi materi")
    : undefined;

  const embedUrl = normalizeEmbedUrl(c.embedUrl);
  const embedTitle = embedUrl
    ? optStr(c.embedTitle, LIMITS.short) ?? "Pratinjau Tautan Interaktif"
    : undefined;
  const embedCaption = embedUrl ? optStr(c.embedCaption, LIMITS.short) : undefined;

  if (!title && !content && !codeSnippet && !imageUrl && !embedUrl) return null;

  const calloutRaw = asObject(c.callout);
  const calloutTitle = str(calloutRaw.title, LIMITS.short);
  const calloutContent = str(calloutRaw.content, LIMITS.summary);
  const calloutType = CALLOUT_TYPES.includes(calloutRaw.type as CalloutType)
    ? (calloutRaw.type as CalloutType)
    : "info";

  return {
    id: id(c.id),
    title,
    summary: optStr(c.summary, LIMITS.summary),
    durationMinutes: optInt(c.durationMinutes, 600),
    content,
    imageUrl,
    imageCaption,
    imageAlt,
    embedUrl,
    embedTitle,
    embedCaption,
    callout:
      calloutTitle || calloutContent
        ? { type: calloutType, title: calloutTitle, content: calloutContent }
        : null,
    codeSnippet: codeSnippet || undefined,
    codeTitle: codeSnippet ? optStr(c.codeTitle, LIMITS.short) : undefined,
    codeLanguage: codeSnippet ? optStr(c.codeLanguage, 30) : undefined,
    codeCaption: codeSnippet ? optStr(c.codeCaption, LIMITS.short) : undefined,
  };
}

function question(raw: unknown): QuizQuestion | null {
  const q = asObject(raw);
  const text = str(q.question, LIMITS.summary);
  const rawOptions = asArray(q.options).slice(0, MAX_QUIZ_OPTIONS);
  const rawCorrect = typeof q.correctIndex === "number" ? q.correctIndex : Number(q.correctIndex);

  const options: string[] = [];
  let correctIndex = -1;
  rawOptions.forEach((opt, i) => {
    const s = str(opt, LIMITS.short);
    if (!s) return;
    if (i === rawCorrect) correctIndex = options.length;
    options.push(s);
  });

  if (!text || options.length < MIN_QUIZ_OPTIONS) return null;
  return {
    id: id(q.id),
    question: text,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    explanation: optStr(q.explanation, LIMITS.summary),
  };
}

function practiceFile(raw: unknown): PracticeFile | null {
  const f = asObject(raw);
  const url = sanitizeSafeUrl(str(f.url, 500));
  if (!url) return null;

  const isExternalUrl = /^https?:\/\//i.test(url);
  const isLink = f.isLink === true || (isExternalUrl && f.isLink !== false);

  if (isLink) {
    let hostLabel = "Tautan";
    try {
      hostLabel = isExternalUrl ? new URL(url).hostname.replace(/^www\./i, "") : "Tautan";
    } catch {
      hostLabel = "Tautan";
    }
    return {
      id: id(f.id),
      title: str(f.title, LIMITS.short) || hostLabel,
      url,
      isLink: true,
      fileName: undefined,
      fileType: undefined,
      fileSize: undefined,
      description: optStr(f.description, LIMITS.summary),
    };
  }

  const fileName = optStr(f.fileName, LIMITS.short) ?? decodeURIComponent(url.split("/").pop() ?? "");
  const ext = fileName.includes(".")
    ? fileName.split(".").pop()!.toUpperCase().slice(0, 8)
    : undefined;
  return {
    id: id(f.id),
    title: str(f.title, LIMITS.short) || fileName || "File praktikum",
    url,
    isLink: false,
    fileName: fileName || undefined,
    fileType: optStr(f.fileType, 8)?.toUpperCase() ?? ext,
    fileSize: optStr(f.fileSize, 20),
    description: optStr(f.description, LIMITS.summary),
  };
}

export type ParsedCourse = { ok: true; value: CourseInput } | { ok: false; error: string };

export function parseCourseInput(raw: unknown): ParsedCourse {
  const c = asObject(raw);
  const title = str(c.title, LIMITS.title);
  if (!title) return { ok: false, error: "Judul materi wajib diisi." };

  const slug = slugify(str(c.slug, LIMITS.slug * 2)) || slugify(title) || `materi-${Date.now()}`;
  const grade = GRADE_LEVELS.includes(c.grade as GradeLevel) ? (c.grade as GradeLevel) : null;

  return {
    ok: true,
    value: {
      slug,
      title,
      grade,
      category: optStr(c.category, LIMITS.short) ?? null,
      summary: optStr(c.summary, LIMITS.summary) ?? null,
      estimatedMinutes: optInt(c.estimatedMinutes, 6_000),
      isPopular: c.isPopular === true,
      isPublished: c.isPublished !== false,
      learningObjectives: stringList(c.learningObjectives),
      softwareUsed: stringList(c.softwareUsed),
      chapters: asArray(c.chapters)
        .map(chapter)
        .filter((x): x is Chapter => x !== null)
        .slice(0, LIMITS.chapters),
      practiceFiles: asArray(c.practiceFiles)
        .map(practiceFile)
        .filter((x): x is PracticeFile => x !== null)
        .slice(0, LIMITS.files),
      quizQuestions: asArray(c.quizQuestions)
        .map(question)
        .filter((x): x is QuizQuestion => x !== null)
        .slice(0, LIMITS.questions),
    },
  };
}
