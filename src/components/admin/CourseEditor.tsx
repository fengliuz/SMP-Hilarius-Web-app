"use client";

import { useEffect, useEffectEvent, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  ChevronDown,
  CircleCheck,
  Code2,
  ExternalLink,
  FileText,
  HelpCircle,
  ImagePlus,
  Info,
  Layers,
  Link2,
  ListChecks,
  LoaderCircle,
  MessageSquareWarning,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { deleteCourse, saveCourse } from "@/app/admin/materi/actions";
import {
  GRADE_LEVELS,
  MAX_QUIZ_OPTIONS,
  MIN_QUIZ_OPTIONS,
  type CalloutType,
  type Course,
  type GradeLevel,
} from "@/data/courseTypes";

/* ------------------------------------------------------------------ */
/* Bentuk data di editor (semua angka disimpan sebagai teks input)     */
/* ------------------------------------------------------------------ */

interface DraftChapter {
  id: string;
  title: string;
  summary: string;
  durationMinutes: string;
  content: string;
  showImage: boolean;
  imageUrl: string;
  imageCaption: string;
  imageAlt: string;
  showEmbed: boolean;
  embedUrl: string;
  embedTitle: string;
  embedCaption: string;
  showCode: boolean;
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
  codeCaption: string;
  showCallout: boolean;
  calloutType: CalloutType;
  calloutTitle: string;
  calloutContent: string;
}

interface DraftQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface DraftFile {
  id: string;
  title: string;
  url: string;
  isLink?: boolean;
  fileName: string;
  fileType: string;
  fileSize: string;
  description: string;
}

interface Draft {
  title: string;
  slug: string;
  grade: GradeLevel | "";
  category: string;
  summary: string;
  estimatedMinutes: string;
  isPublished: boolean;
  isPopular: boolean;
  learningObjectives: string;
  softwareUsed: string;
  chapters: DraftChapter[];
  practiceFiles: DraftFile[];
  quizQuestions: DraftQuestion[];
}

// crypto.randomUUID hanya ada di HTTPS/localhost; lab bisa saja memakai HTTP biasa.
function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function emptyChapter(id = newId()): DraftChapter {
  return {
    id,
    title: "",
    summary: "",
    durationMinutes: "",
    content: "",
    showImage: false,
    imageUrl: "",
    imageCaption: "",
    imageAlt: "",
    showEmbed: false,
    embedUrl: "",
    embedTitle: "",
    embedCaption: "",
    showCode: false,
    codeTitle: "",
    codeLanguage: "",
    codeSnippet: "",
    codeCaption: "",
    showCallout: false,
    calloutType: "info",
    calloutTitle: "",
    calloutContent: "",
  };
}

function emptyQuestion(): DraftQuestion {
  return { id: newId(), question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" };
}

function toDraft(course: Course | null): Draft {
  if (!course) {
    return {
      title: "",
      slug: "",
      grade: "",
      category: "",
      summary: "",
      estimatedMinutes: "",
      isPublished: true,
      isPopular: false,
      learningObjectives: "",
      softwareUsed: "",
      // id tetap (bukan acak) agar render server & browser sama
      chapters: [emptyChapter("bab-pertama")],
      practiceFiles: [],
      quizQuestions: [],
    };
  }
  return {
    title: course.title,
    slug: course.slug,
    grade: course.grade ?? "",
    category: course.category ?? "",
    summary: course.summary ?? "",
    estimatedMinutes: course.estimatedMinutes ? String(course.estimatedMinutes) : "",
    isPublished: course.isPublished,
    isPopular: course.isPopular,
    learningObjectives: course.learningObjectives.join("\n"),
    softwareUsed: course.softwareUsed.join("\n"),
    chapters: course.chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      summary: ch.summary ?? "",
      durationMinutes: ch.durationMinutes ? String(ch.durationMinutes) : "",
      content: ch.content,
      showImage: Boolean(ch.imageUrl),
      imageUrl: ch.imageUrl ?? "",
      imageCaption: ch.imageCaption ?? "",
      imageAlt: ch.imageAlt ?? "",
      showEmbed: Boolean(ch.embedUrl),
      embedUrl: ch.embedUrl ?? "",
      embedTitle: ch.embedTitle ?? "",
      embedCaption: ch.embedCaption ?? "",
      showCode: Boolean(ch.codeSnippet),
      codeTitle: ch.codeTitle ?? "",
      codeLanguage: ch.codeLanguage ?? "",
      codeSnippet: ch.codeSnippet ?? "",
      codeCaption: ch.codeCaption ?? "",
      showCallout: Boolean(ch.callout),
      calloutType: ch.callout?.type ?? "info",
      calloutTitle: ch.callout?.title ?? "",
      calloutContent: ch.callout?.content ?? "",
    })),
    practiceFiles: course.practiceFiles.map((f) => ({
      id: f.id,
      title: f.title,
      url: f.url,
      isLink: f.isLink ?? /^https?:\/\//i.test(f.url),
      fileName: f.fileName ?? "",
      fileType: f.fileType ?? "",
      fileSize: f.fileSize ?? "",
      description: f.description ?? "",
    })),
    quizQuestions: course.quizQuestions.map((q) => ({
      id: q.id,
      question: q.question,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation ?? "",
    })),
  };
}

/** Data yang dikirim ke server. Bagian yang dimatikan dikosongkan; sisanya dirapikan server. */
function toPayload(d: Draft) {
  return {
    ...d,
    grade: d.grade || null,
    chapters: d.chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      summary: ch.summary,
      durationMinutes: ch.durationMinutes,
      content: ch.content,
      imageUrl: ch.showImage ? ch.imageUrl : "",
      imageCaption: ch.showImage ? ch.imageCaption : "",
      imageAlt: ch.showImage ? ch.imageAlt : "",
      embedUrl: ch.showEmbed ? ch.embedUrl : "",
      embedTitle: ch.showEmbed ? ch.embedTitle : "",
      embedCaption: ch.showEmbed ? ch.embedCaption : "",
      codeSnippet: ch.showCode ? ch.codeSnippet : "",
      codeTitle: ch.codeTitle,
      codeLanguage: ch.codeLanguage,
      codeCaption: ch.codeCaption,
      callout: ch.showCallout
        ? { type: ch.calloutType, title: ch.calloutTitle, content: ch.calloutContent }
        : null,
    })),
  };
}

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/* ------------------------------------------------------------------ */
/* Komponen kecil                                                      */
/* ------------------------------------------------------------------ */

const inputCls =
  "w-full rounded-xl border border-[#EADFA8] bg-white/80 px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-slate-400 transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#FACC15]";
const smallBtnCls =
  "inline-flex items-center gap-1.5 rounded-lg border border-[#EADFA8] bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-bold text-[#1E293B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:pointer-events-none disabled:opacity-40";
const iconBtnCls =
  "rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-[#F7F3DF] hover:text-[#1D4ED8] disabled:pointer-events-none disabled:opacity-30";
const dangerIconBtnCls =
  "rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600";

function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-extrabold text-[#1E293B]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Section({
  icon,
  title,
  description,
  count,
  children,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="card-3d rounded-3xl border border-[#EADFA8] bg-[#FFFDF7] p-5 sm:p-6">
      <header className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8] text-[#FACC15]">
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#1E293B]">
            {title}
            {count !== undefined && count > 0 && (
              <span className="rounded-full bg-[#FACC15] px-2 py-0.5 text-xs font-extrabold text-[#1E293B]">
                {count}
              </span>
            )}
          </h2>
          {description && <p className="mt-0.5 text-sm text-slate-600">{description}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#EADFA8] bg-white/60 p-3 transition-colors hover:border-[#1D4ED8]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#FACC15] ${
          checked ? "bg-[#1D4ED8]" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-[18px] bg-[#FACC15]" : "left-0.5"
          }`}
        />
      </span>
      <span>
        <span className="block text-sm font-bold text-[#1E293B]">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

function OptionalPart({
  open,
  onToggle,
  icon,
  label,
  children,
}: {
  open: boolean;
  onToggle: (open: boolean) => void;
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  if (!open) {
    return (
      <button type="button" onClick={() => onToggle(true)} className={smallBtnCls}>
        <Plus className="h-3.5 w-3.5" />
        {icon}
        {label}
      </button>
    );
  }
  return (
    <div className="w-full rounded-2xl border border-dashed border-[#EADFA8] bg-[#FCFBF0] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
          {icon}
          {label}
        </p>
        <button type="button" onClick={() => onToggle(false)} className={smallBtnCls}>
          <X className="h-3.5 w-3.5" />
          Hapus bagian ini
        </button>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];
const CALLOUT_LABELS: Record<CalloutType, string> = { info: "Info", tip: "Tips", warning: "Perhatian" };

export default function CourseEditor({ course }: { course: Course | null }) {
  const router = useRouter();
  const [courseId, setCourseId] = useState<number | null>(course?.id ?? null);
  const [draft, setDraft] = useState<Draft>(() => toDraft(course));
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(toPayload(toDraft(course))));
  const [publishedSlug, setPublishedSlug] = useState<string | null>(
    course?.isPublished ? course.slug : null
  );
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingChapterId, setUploadingChapterId] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDirty = JSON.stringify(toPayload(draft)) !== savedSnapshot;

  /* ---------- perubahan state ---------- */
  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const updateChapter = (id: string, patch: Partial<DraftChapter>) =>
    setDraft((d) => ({ ...d, chapters: d.chapters.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const updateQuestion = (id: string, patch: Partial<DraftQuestion>) =>
    setDraft((d) => ({
      ...d,
      quizQuestions: d.quizQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
  const updateFile = (id: string, patch: Partial<DraftFile>) =>
    setDraft((d) => ({ ...d, practiceFiles: d.practiceFiles.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));

  const addChapter = () => {
    const ch = emptyChapter();
    setDraft((d) => ({ ...d, chapters: [...d.chapters, ch] }));
    requestAnimationFrame(() => document.getElementById(`bab-${ch.id}`)?.focus());
  };
  const removeChapter = (ch: DraftChapter, index: number) => {
    const hasContent = ch.title || ch.content || ch.codeSnippet || ch.imageUrl || ch.embedUrl;
    if (hasContent && !window.confirm(`Hapus ${ch.title ? `"${ch.title}"` : `Bab ${index + 1}`}?`)) return;
    setDraft((d) => ({ ...d, chapters: d.chapters.filter((c) => c.id !== ch.id) }));
  };
  const toggleCollapsed = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const addQuestion = () => {
    const q = emptyQuestion();
    setDraft((d) => ({ ...d, quizQuestions: [...d.quizQuestions, q] }));
    requestAnimationFrame(() => document.getElementById(`soal-${q.id}`)?.focus());
  };
  const removeOption = (q: DraftQuestion, optIndex: number) => {
    const options = q.options.filter((_, i) => i !== optIndex);
    let correctIndex = q.correctIndex;
    if (optIndex === q.correctIndex) correctIndex = 0;
    else if (optIndex < q.correctIndex) correctIndex -= 1;
    updateQuestion(q.id, { options, correctIndex });
  };

  /* ---------- unggah gambar artikel bab ---------- */
  const uploadChapterImage = async (chapterId: string, file: File | null) => {
    if (!file) return;
    setUploadingChapterId(chapterId);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({
        error: res.status === 413 ? "file terlalu besar untuk server." : "server tidak merespons dengan benar.",
      }));
      if (!res.ok) {
        setUploadError(`${file.name}: ${data.error ?? "gagal diunggah."}`);
        return;
      }
      const cleanCaption = data.fileName?.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") ?? "";
      updateChapter(chapterId, {
        showImage: true,
        imageUrl: data.url ?? "",
        imageCaption: cleanCaption,
        imageAlt: cleanCaption,
      });
    } catch {
      setUploadError(`${file.name}: koneksi ke server terputus.`);
    } finally {
      setUploadingChapterId(null);
    }
  };

  /* ---------- unggah file ---------- */
  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      try {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await res.json().catch(() => ({
          error: res.status === 413 ? "file terlalu besar untuk server." : "server tidak merespons dengan benar.",
        }));
        if (!res.ok) {
          errors.push(`${file.name}: ${data.error ?? "gagal diunggah."}`);
          continue;
        }
        const row: DraftFile = {
          id: newId(),
          title: data.fileName?.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") ?? file.name,
          url: data.url,
          isLink: false,
          fileName: data.fileName ?? file.name,
          fileType: data.fileType ?? "",
          fileSize: data.fileSize ?? "",
          description: "",
        };
        setDraft((d) => ({ ...d, practiceFiles: [...d.practiceFiles, row] }));
      } catch {
        errors.push(`${file.name}: koneksi ke server terputus.`);
      }
    }
    setUploading(false);
    if (errors.length) setUploadError(errors.join(" Â· "));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addLinkFile = () =>
    setDraft((d) => ({
      ...d,
      practiceFiles: [
        ...d.practiceFiles,
        { id: newId(), title: "", url: "", isLink: true, fileName: "", fileType: "", fileSize: "", description: "" },
      ],
    }));

  /* ---------- simpan & hapus ---------- */
  const save = () => {
    if (isSaving) return;
    if (!draft.title.trim()) {
      setStatus({ tone: "error", text: "Isi judul materi dulu â€” hanya itu yang wajib." });
      document.getElementById("judul-materi")?.focus();
      return;
    }
    const payload = toPayload(draft);
    startSaving(async () => {
      const result = await saveCourse(courseId, payload);
      if (!result.ok) {
        setStatus({ tone: "error", text: result.error });
        return;
      }
      const nextDraft = { ...draft, slug: result.slug };
      setDraft(nextDraft);
      setSavedSnapshot(JSON.stringify(toPayload(nextDraft)));
      setPublishedSlug(result.isPublished ? result.slug : null);
      setStatus({
        tone: "ok",
        text: result.isPublished ? "Tersimpan dan sudah tampil untuk siswa." : "Tersimpan sebagai draf (belum tampil untuk siswa).",
      });
      if (courseId === null) {
        setCourseId(result.id);
        router.replace(`/admin/materi/${result.id}`);
      }
    });
  };

  const remove = () => {
    if (courseId === null) return;
    if (!window.confirm(`Hapus materi "${draft.title || "tanpa judul"}" secara permanen?`)) return;
    startDeleting(async () => {
      const result = await deleteCourse(courseId);
      if (!result.ok) {
        setStatus({ tone: "error", text: result.error ?? "Materi gagal dihapus." });
        return;
      }
      setSavedSnapshot(JSON.stringify(toPayload(draft)));
      router.push("/admin/materi");
    });
  };

  /* ---------- pengaman: Ctrl+S & peringatan perubahan belum disimpan ---------- */
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      save();
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || e.defaultPrevented) return;
      if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      if (!window.confirm("Ada perubahan yang belum disimpan. Tinggalkan halaman ini?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [isDirty]);

  /* ---------- tampilan ---------- */
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/materi" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Semua materi
        </Link>
        <p className="flex items-center gap-1.5 rounded-xl bg-[#FEF9C3] px-3 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-[#EAB308]/50">
          <Info className="h-3.5 w-3.5" />
          Hanya <strong>judul</strong> yang wajib. Bagian lain boleh dikosongkan.
        </p>
      </div>

      {/* ---------------- Info dasar ---------------- */}
      <Section icon={<BookOpen className="h-5 w-5" />} title="Info Materi" description="Judul, kelas, dan ringkasan yang tampil di katalog.">
        <div className="space-y-4">
          <Field label="Judul materi *">
            <input
              id="judul-materi"
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Contoh: Mengenal Algoritma dengan Scratch"
              className={`${inputCls} text-base font-bold`}
              maxLength={160}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Kelas">
              <select
                value={draft.grade}
                onChange={(e) => update({ grade: e.target.value as GradeLevel | "" })}
                className={inputCls}
              >
                <option value="">Semua kelas</option>
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Kategori">
              <input
                value={draft.category}
                onChange={(e) => update({ category: e.target.value })}
                placeholder="Pemrograman, Desain, ..."
                className={inputCls}
                list="kategori-materi"
              />
              <datalist id="kategori-materi">
                {["Pemrograman", "Algoritma", "Desain Grafis", "Office", "Jaringan", "Etika Digital"].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Perkiraan waktu (menit)" hint="Kosong = dijumlah dari bab">
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={draft.estimatedMinutes}
                onChange={(e) => update({ estimatedMinutes: e.target.value })}
                placeholder="60"
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Ringkasan singkat">
            <textarea
              value={draft.summary}
              onChange={(e) => update({ summary: e.target.value })}
              rows={3}
              placeholder="Satu-dua kalimat tentang apa yang akan dipelajari siswa."
              className={inputCls}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              checked={draft.isPublished}
              onChange={(isPublished) => update({ isPublished })}
              label="Tampilkan untuk siswa"
              hint={draft.isPublished ? "Muncul di katalog materi" : "Draf â€” hanya terlihat di admin"}
            />
            <Toggle
              checked={draft.isPopular}
              onChange={(isPopular) => update({ isPopular })}
              label="Materi pilihan"
              hint="Ditampilkan di beranda"
            />
          </div>
          <details className="group rounded-xl border border-[#EADFA8] bg-white/50 px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-slate-700">
              Pengaturan lain (opsional)
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Alamat halaman (slug)" hint={`/materi/${draft.slug || "dibuat-otomatis-dari-judul"}`}>
                <input
                  value={draft.slug}
                  onChange={(e) => update({ slug: e.target.value })}
                  placeholder="otomatis dari judul"
                  className={`${inputCls} font-mono`}
                />
              </Field>
              <div className="hidden sm:block" />
              <Field label="Tujuan pembelajaran" hint="Satu tujuan per baris">
                <textarea
                  value={draft.learningObjectives}
                  onChange={(e) => update({ learningObjectives: e.target.value })}
                  rows={4}
                  placeholder={"Memahami konsep algoritma\nMembuat program sederhana"}
                  className={inputCls}
                />
              </Field>
              <Field label="Aplikasi yang dipakai" hint="Satu aplikasi per baris">
                <textarea
                  value={draft.softwareUsed}
                  onChange={(e) => update({ softwareUsed: e.target.value })}
                  rows={4}
                  placeholder={"Scratch 3\nGoogle Chrome"}
                  className={inputCls}
                />
              </Field>
            </div>
          </details>
        </div>
      </Section>

      {/* ---------------- Bab ---------------- */}
      <Section  icon={<Layers className="h-5 w-5" />}
        title="Isi Materi"
        count={draft.chapters.length}
        description="Pecah materi menjadi beberapa bab, atau cukup satu bab saja.">
        <div className="space-y-4">
          {draft.chapters.map((ch, index) => {
            const isCollapsed = collapsed.has(ch.id);
            return (
              <article key={ch.id} className="overflow-hidden rounded-2xl border border-[#EADFA8] bg-white/70">
                <div className="flex items-center gap-2 border-b border-[#EADFA8] bg-[#F7F3DF] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => toggleCollapsed(ch.id)}
                    aria-expanded={!isCollapsed}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#1D4ED8] transition-transform ${isCollapsed ? "-rotate-90" : ""}`} />
                    <span className="rounded-md bg-[#1D4ED8] px-2 py-0.5 text-[11px] font-extrabold text-white">Bab {index + 1}</span>
                    <span className="truncate text-sm font-bold text-[#1E293B]">{ch.title || "Tanpa judul"}</span>
                  </button>
                  <button type="button" onClick={() => update({ chapters: move(draft.chapters, index, -1) })} disabled={index === 0} className={iconBtnCls} aria-label="Pindah ke atas">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => update({ chapters: move(draft.chapters, index, 1) })} disabled={index === draft.chapters.length - 1} className={iconBtnCls} aria-label="Pindah ke bawah">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => removeChapter(ch, index)} className={dangerIconBtnCls} aria-label={`Hapus bab ${index + 1}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="space-y-4 p-4">
                    <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                      <Field label="Judul bab">
                        <input
                          id={`bab-${ch.id}`}
                          value={ch.title}
                          onChange={(e) => updateChapter(ch.id, { title: e.target.value })}
                          placeholder={`Bab ${index + 1}`}
                          className={`${inputCls} font-semibold`}
                        />
                      </Field>
                      <Field label="Durasi (menit)">
                        <input
                          type="number"
                          min={1}
                          inputMode="numeric"
                          value={ch.durationMinutes}
                          onChange={(e) => updateChapter(ch.id, { durationMinutes: e.target.value })}
                          placeholder="15"
                          className={inputCls}
                        />
                      </Field>
                    </div>
                    <Field label="Isi bab" hint="Tulis bebas. Beri satu baris kosong untuk memulai paragraf baru.">
                      <textarea
                        value={ch.content}
                        onChange={(e) => updateChapter(ch.id, { content: e.target.value })}
                        rows={9}
                        placeholder="Tuliskan penjelasan materi di sini..."
                        className={`${inputCls} leading-relaxed`}
                      />
                    </Field>

                    <div className="flex flex-wrap gap-2">
                      <OptionalPart
                        open={ch.showImage}
                        onToggle={(showImage) => updateChapter(ch.id, { showImage })}
                        icon={<ImagePlus className="h-3.5 w-3.5" />}
                        label="Gambar artikel"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <label className={smallBtnCls}>
                            {uploadingChapterId === ch.id ? (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            <span>{uploadingChapterId === ch.id ? "Mengunggah gambar..." : "Unggah gambar"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                void uploadChapterImage(ch.id, f);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <span className="text-xs text-slate-500">atau tempel URL / path gambar di bawah</span>
                        </div>
                        <Field label="URL atau path gambar" hint="Contoh: /images/gedung-smp-st-hilarius.jpg atau https://...">
                          <input
                            value={ch.imageUrl}
                            onChange={(e) => updateChapter(ch.id, { imageUrl: e.target.value })}
                            placeholder="/berkas/... atau https://..."
                            className={inputCls}
                          />
                        </Field>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Keterangan gambar (caption)">
                            <input
                              value={ch.imageCaption}
                              onChange={(e) => updateChapter(ch.id, { imageCaption: e.target.value })}
                              placeholder="Contoh: Diagram topologi jaringan bintang"
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Teks alternatif (alt)">
                            <input
                              value={ch.imageAlt}
                              onChange={(e) => updateChapter(ch.id, { imageAlt: e.target.value })}
                              placeholder="Deskripsi singkat isi gambar"
                              className={inputCls}
                            />
                          </Field>
                        </div>
                        {ch.imageUrl.trim() && (
                          <div className="overflow-hidden rounded-xl border border-[#EADFA8] bg-[#FFFDF7] p-2.5">
                            <img
                              src={ch.imageUrl.trim()}
                              alt={ch.imageAlt || ch.imageCaption || "Pratinjau gambar artikel"}
                              className="max-h-52 w-full rounded-lg object-contain bg-[#FCFBF0]"
                            />
                            {ch.imageCaption && (
                              <p className="mt-1.5 text-center text-xs text-slate-600">{ch.imageCaption}</p>
                            )}
                          </div>
                        )}
                      </OptionalPart>

                      <OptionalPart
                        open={ch.showEmbed}
                        onToggle={(showEmbed) => updateChapter(ch.id, { showEmbed })}
                        icon={<ExternalLink className="h-3.5 w-3.5" />}
                        label="Slot Iframe / Tautan Redirect"
                      >
                        <Field
                          label="URL tujuan "
                       
                        >
                          <input
                            value={ch.embedUrl}
                            onChange={(e) => updateChapter(ch.id, { embedUrl: e.target.value })}
                            placeholder="test1feng"
                            className={inputCls}
                          />
                        </Field>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Judul kartu / iframe">
                            <input
                              value={ch.embedTitle}
                              onChange={(e) => updateChapter(ch.id, { embedTitle: e.target.value })}
                              placeholder="Contoh: Simulasi Gerbang Logika"
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Keterangan singkat">
                            <input
                              value={ch.embedCaption}
                              onChange={(e) => updateChapter(ch.id, { embedCaption: e.target.value })}
                              placeholder="Klik bingkai atau tombol untuk membuka di tab baru"
                              className={inputCls}
                            />
                          </Field>
                        </div>
                      </OptionalPart>

                      <OptionalPart
                        open={ch.showCode}
                        onToggle={(showCode) => updateChapter(ch.id, { showCode })}
                        icon={<Code2 className="h-3.5 w-3.5" />}
                        label="Contoh kode"
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Judul kode">
                            <input value={ch.codeTitle} onChange={(e) => updateChapter(ch.id, { codeTitle: e.target.value })} placeholder="halo.py" className={inputCls} />
                          </Field>
                          <Field label="Bahasa">
                            <input
                              value={ch.codeLanguage}
                              onChange={(e) => updateChapter(ch.id, { codeLanguage: e.target.value })}
                              placeholder="python"
                              list="bahasa-kode"
                              className={inputCls}
                            />
                          </Field>
                        </div>
                        <textarea
                          value={ch.codeSnippet}
                          onChange={(e) => updateChapter(ch.id, { codeSnippet: e.target.value })}
                          rows={7}
                          spellCheck={false}
                          placeholder={'print("Halo, Lab Informatika!")'}
                          className={`${inputCls} bg-[#0F172A] font-mono text-[13px] text-slate-100 placeholder:text-slate-500`}
                        />
                        <input value={ch.codeCaption} onChange={(e) => updateChapter(ch.id, { codeCaption: e.target.value })} placeholder="Keterangan di bawah kode (opsional)" className={inputCls} />
                      </OptionalPart>

                      <OptionalPart
                        open={ch.showCallout}
                        onToggle={(showCallout) => updateChapter(ch.id, { showCallout })}
                        icon={<MessageSquareWarning className="h-3.5 w-3.5" />}
                        label="Kotak catatan"
                      >
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(CALLOUT_LABELS) as CalloutType[]).map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => updateChapter(ch.id, { calloutType: type })}
                              aria-pressed={ch.calloutType === type}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                ch.calloutType === type
                                  ? "bg-[#1D4ED8] text-white"
                                  : "border border-[#EADFA8] bg-[#FFFDF7] text-[#1E293B] hover:border-[#1D4ED8]"
                              }`}
                            >
                              {CALLOUT_LABELS[type]}
                            </button>
                          ))}
                        </div>
                        <input value={ch.calloutTitle} onChange={(e) => updateChapter(ch.id, { calloutTitle: e.target.value })} placeholder="Judul kotak (opsional)" className={inputCls} />
                        <textarea value={ch.calloutContent} onChange={(e) => updateChapter(ch.id, { calloutContent: e.target.value })} rows={3} placeholder="Isi catatan atau tips..." className={inputCls} />
                      </OptionalPart>
                    </div>
                  </div>
                )}
                </article>
            );
          })}

          <button type="button" onClick={addChapter} className={`${smallBtnCls} py-2.5 px-4 text-sm`}>
            <Plus className="h-4 w-4" />
            Tambah bab
          </button>
        </div>
      </Section>

      {/* ---------------- File & Tautan Praktikum ---------------- */}
      <Section
        icon={<ListChecks className="h-5 w-5" />}
        title="File & Tautan Praktikum"
        count={draft.practiceFiles.length}
        description="Unggah lembar kerja/file latihan, atau tambahkan tautan referensi luar yang dibuka di tab baru."
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className={smallBtnCls}
            >
              {uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{uploading ? "Mengunggah..." : "Unggah file"}</span>
            </button>
            <button type="button" onClick={addLinkFile} className={smallBtnCls}>
              <Link2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Tambah tautan</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => void uploadFiles(e.target.files)}
            />
          </div>

          {uploadError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
              {uploadError}
            </p>
          )}

          {draft.practiceFiles.length > 0 && (
            <div className="space-y-3">
              {draft.practiceFiles.map((file, idx) => {
                const isLinkItem = Boolean(file.isLink || /^https?:\/\//i.test(file.url));
                return (
                  <div key={file.id} className="rounded-2xl border border-[#EADFA8] bg-white/70 p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8]">
                        {isLinkItem ? (
                          <Link2 className="h-3.5 w-3.5" />
                        ) : (
                          <FileText className="h-3.5 w-3.5" />
                        )}
                        <span>{isLinkItem ? `Tautan ${idx + 1}` : `File ${idx + 1}`}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            practiceFiles: d.practiceFiles.filter((item) => item.id !== file.id),
                          }))
                        }
                        className={dangerIconBtnCls}
                        aria-label={`Hapus item ${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Judul">
                        <input
                          value={file.title}
                          onChange={(e) => updateFile(file.id, { title: e.target.value })}
                          placeholder={isLinkItem ? "Contoh: Referensi Dokumentasi" : "Nama file praktikum"}
                          className={inputCls}
                        />
                      </Field>
                      <Field label="URL / Path">
                        <input
                          value={file.url}
                          onChange={(e) => {
                            const nextUrl = e.target.value;
                            updateFile(file.id, {
                              url: nextUrl,
                              isLink: /^https?:\/\//i.test(nextUrl) ? true : file.isLink,
                            });
                          }}
                          placeholder="https://... atau /berkas/..."
                          className={inputCls}
                        />
                      </Field>
                    </div>
                    <Field label="Keterangan singkat" className="mt-3">
                      <input
                        value={file.description}
                        onChange={(e) => updateFile(file.id, { description: e.target.value })}
                        placeholder="Catatan penggunaan file atau tautan ini..."
                        className={inputCls}
                      />
                    </Field>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Section>

      {/* ---------------- Kuis Latihan ---------------- */}
      <Section
        icon={<HelpCircle className="h-5 w-5" />}
        title="Kuis Latihan"
        count={draft.quizQuestions.length}
        description="Soal pilihan ganda interaktif dengan pembahasan instan di akhir materi."
      >
        <div className="space-y-4">
          {draft.quizQuestions.map((q, qIdx) => (
            <div key={q.id} className="rounded-2xl border border-[#EADFA8] bg-white/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#1D4ED8] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  Soal {qIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      quizQuestions: d.quizQuestions.filter((item) => item.id !== q.id),
                    }))
                  }
                  className={dangerIconBtnCls}
                  aria-label={`Hapus soal ${qIdx + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Field label="Pertanyaan">
                <textarea
                  id={`soal-${q.id}`}
                  value={q.question}
                  onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                  rows={2}
                  placeholder="Tuliskan pertanyaan kuis..."
                  className={inputCls}
                />
              </Field>
              <div className="mt-3 space-y-2">
                <span className="block text-xs font-extrabold text-[#1E293B]">Pilihan jawaban (pilih kunci jawaban)</span>
                {q.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === optIdx}
                      onChange={() => updateQuestion(q.id, { correctIndex: optIdx })}
                      aria-label={`Jadikan opsi ${OPTION_LETTERS[optIdx] ?? optIdx + 1} kunci jawaban`}
                      className="h-4 w-4 accent-[#1D4ED8]"
                    />
                    <span className="w-5 text-xs font-extrabold text-slate-600">
                      {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                    </span>
                    <input
                      value={opt}
                      onChange={(e) => {
                        const nextOptions = [...q.options];
                        nextOptions[optIdx] = e.target.value;
                        updateQuestion(q.id, { options: nextOptions });
                      }}
                      placeholder={`Opsi ${OPTION_LETTERS[optIdx] ?? optIdx + 1}`}
                      className={inputCls}
                    />
                    {q.options.length > MIN_QUIZ_OPTIONS && (
                      <button
                        type="button"
                        onClick={() => removeOption(q, optIdx)}
                        className={dangerIconBtnCls}
                        aria-label="Hapus opsi"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                {q.options.length < MAX_QUIZ_OPTIONS && (
                  <button
                    type="button"
                    onClick={() => updateQuestion(q.id, { options: [...q.options, ""] })}
                    className={`${smallBtnCls} mt-1`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah opsi
                  </button>
                )}
              </div>
              <Field label="Pembahasan (opsional)" className="mt-3">
                <textarea
                  value={q.explanation}
                  onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                  rows={2}
                  placeholder="Penjelasan mengapa jawaban tersebut tepat..."
                  className={inputCls}
                />
              </Field>
            </div>
          ))}
          <button type="button" onClick={addQuestion} className={`${smallBtnCls} py-2.5 px-4 text-sm`}>
            <Plus className="h-4 w-4" />
            Tambah soal
          </button>
        </div>
      </Section>

      {/* ---------------- Bilah simpan bawah ---------------- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#EADFA8] bg-[#FFFDF7]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {status ? (
              <p
                className={`flex items-center gap-1.5 text-xs font-bold sm:text-sm ${
                  status.tone === "ok" ? "text-emerald-700" : "text-red-700"
                }`}
              >
                <CircleCheck className="h-4 w-4 shrink-0" />
                <span>{status.text}</span>
              </p>
            ) : isDirty ? (
              <p className="text-xs font-semibold text-amber-800">
                Ada perubahan belum disimpan Â· Tekan Ctrl+S untuk menyimpan
              </p>
            ) : (
              <p className="text-xs text-slate-500">Semua perubahan tersimpan</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {publishedSlug && (
              <Link
                href={`/materi/${publishedSlug}`}
                target="_blank"
                className={smallBtnCls}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Lihat materi</span>
              </Link>
            )}
            {courseId !== null && (
              <button
                type="button"
                disabled={isDeleting}
                onClick={remove}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50 sm:text-sm"
              >
                {isDeleting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                <span>Hapus</span>
              </button>
            )}
            <button
              type="button"
              disabled={isSaving}
              onClick={save}
              className="btn-3d-blue inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-50 sm:text-sm"
            >
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#FACC15]" />}
              <span>{isSaving ? "Menyimpan..." : "Simpan Materi"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
