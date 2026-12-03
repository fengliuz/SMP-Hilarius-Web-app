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
    const hasContent = ch.title || ch.content || ch.codeSnippet;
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
    if (errors.length) setUploadError(errors.join(" · "));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addLinkFile = () =>
    setDraft((d) => ({
      ...d,
      practiceFiles: [
        ...d.practiceFiles,
        { id: newId(), title: "", url: "", fileName: "", fileType: "", fileSize: "", description: "" },
      ],
    }));

  /* ---------- simpan & hapus ---------- */
  const save = () => {
    if (isSaving) return;
    if (!draft.title.trim()) {
      setStatus({ tone: "error", text: "Isi judul materi dulu — hanya itu yang wajib." });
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
      setSavedSnapshot(JSON.stringify(toPayload(draft))); // cegah peringatan "belum disimpan"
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
    // Tautan di dalam aplikasi tidak memicu beforeunload, jadi tanyakan manual.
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
              hint={draft.isPublished ? "Muncul di katalog materi" : "Draf — hanya terlihat di admin"}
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
      <Section
        icon={<Layers className="h-5 w-5" />}
        title="Isi Materi"
        count={draft.chapters.length}
        description="Pecah materi menjadi beberapa bab, atau cukup satu bab saja."
      >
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
                        <input value={ch.calloutTitle} onChange={(e) => updateChapter(ch.id, { calloutTitle: e.target.value })} placeholder="Judul catatan" className={inputCls} />
                        <textarea value={ch.calloutContent} onChange={(e) => updateChapter(ch.id, { calloutContent: e.target.value })} rows={3} placeholder="Isi catatan" className={inputCls} />
                      </OptionalPart>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          <datalist id="bahasa-kode">
            {["python", "javascript", "html", "css", "scratch", "teks"].map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>

          {draft.chapters.length === 0 && (
            <p className="rounded-2xl border border-dashed border-[#EADFA8] p-5 text-center text-sm text-slate-500">
              Belum ada bab. Materi tetap bisa disimpan, misalnya hanya berisi file praktikum.
            </p>
          )}

          <button
            type="button"
            onClick={addChapter}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#1D4ED8]/40 py-3 text-sm font-extrabold text-[#1D4ED8] transition-colors hover:border-[#1D4ED8] hover:bg-[#1D4ED8]/5"
          >
            <Plus className="h-4 w-4" />
            Tambah bab
          </button>
        </div>
      </Section>

      {/* ---------------- File praktikum ---------------- */}
      <Section
        icon={<FileText className="h-5 w-5" />}
        title="File Praktikum"
        count={draft.practiceFiles.length}
        description="Opsional. Unggah file dari komputer atau tempel tautan."
      >
        <div className="space-y-3">
          {draft.practiceFiles.map((f, index) => (
            <div key={f.id} className="rounded-2xl border border-[#EADFA8] bg-white/70 p-4">
              <div className="flex items-start gap-3">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF9C3] text-[10px] font-extrabold text-amber-900 ring-1 ring-[#EAB308]/50">
                  {f.fileType || <Link2 className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input value={f.title} onChange={(e) => updateFile(f.id, { title: e.target.value })} placeholder="Nama file untuk siswa" className={`${inputCls} font-semibold`} />
                    {f.url.startsWith("/berkas/") ? (
                      <p className="flex items-center gap-2 truncate rounded-xl bg-[#F7F3DF] px-3.5 py-2.5 text-xs text-slate-600">
                        <CircleCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span className="truncate">{f.fileName || "Terunggah"}{f.fileSize && ` · ${f.fileSize}`}</span>
                      </p>
                    ) : (
                      <input
                        value={f.url}
                        onChange={(e) => updateFile(f.id, { url: e.target.value })}
                        placeholder="https://... atau /files/nama.pdf"
                        className={`${inputCls} font-mono text-xs`}
                      />
                    )}
                  </div>
                  <input value={f.description} onChange={(e) => updateFile(f.id, { description: e.target.value })} placeholder="Keterangan singkat (opsional)" className={inputCls} />
                </div>
                <div className="flex shrink-0 flex-col">
                  <button type="button" onClick={() => update({ practiceFiles: move(draft.practiceFiles, index, -1) })} disabled={index === 0} className={iconBtnCls} aria-label="Pindah ke atas">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => update({ practiceFiles: move(draft.practiceFiles, index, 1) })} disabled={index === draft.practiceFiles.length - 1} className={iconBtnCls} aria-label="Pindah ke bawah">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => update({ practiceFiles: draft.practiceFiles.filter((x) => x.id !== f.id) })} className={dangerIconBtnCls} aria-label="Hapus file">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {uploadError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{uploadError}</p>
          )}

          <div className="flex flex-wrap gap-2">
            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => uploadFiles(e.target.files)} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-extrabold text-[#1E293B] hover:bg-[#EAB308] disabled:opacity-60"
            >
              {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Mengunggah..." : "Unggah file"}
            </button>
            <button type="button" onClick={addLinkFile} className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#FFFDF7] px-4 py-2.5 text-sm font-bold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]">
              <Link2 className="h-4 w-4" />
              Tambah tautan
            </button>
          </div>
        </div>
      </Section>

      {/* ---------------- Kuis ---------------- */}
      <Section
        icon={<HelpCircle className="h-5 w-5" />}
        title="Kuis Latihan"
        count={draft.quizQuestions.length}
        description="Opsional. Tanpa soal, bagian kuis tidak ditampilkan untuk siswa."
      >
        <div className="space-y-4">
          {draft.quizQuestions.map((q, index) => (
            <article key={q.id} className="rounded-2xl border border-[#EADFA8] bg-white/70 p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="rounded-md bg-[#FACC15] px-2 py-0.5 text-[11px] font-extrabold text-[#1E293B]">Soal {index + 1}</span>
                <span className="flex-1" />
                <button type="button" onClick={() => update({ quizQuestions: move(draft.quizQuestions, index, -1) })} disabled={index === 0} className={iconBtnCls} aria-label="Pindah ke atas">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => update({ quizQuestions: move(draft.quizQuestions, index, 1) })} disabled={index === draft.quizQuestions.length - 1} className={iconBtnCls} aria-label="Pindah ke bawah">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => update({ quizQuestions: draft.quizQuestions.filter((x) => x.id !== q.id) })} className={dangerIconBtnCls} aria-label={`Hapus soal ${index + 1}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <textarea
                id={`soal-${q.id}`}
                value={q.question}
                onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                rows={2}
                placeholder="Tulis pertanyaan..."
                className={`${inputCls} font-semibold`}
              />

              <fieldset className="mt-3 space-y-2">
                <legend className="mb-1.5 text-xs font-extrabold text-[#1E293B]">
                  Pilihan jawaban <span className="font-semibold text-slate-500">— klik bulatan untuk menandai jawaban benar</span>
                </legend>
                {q.options.map((opt, optIndex) => {
                  const isCorrect = q.correctIndex === optIndex;
                  return (
                    <div key={optIndex} className="flex items-center gap-2">
                      <label className="cursor-pointer" title="Tandai sebagai jawaban benar">
                        <input
                          type="radio"
                          name={`benar-${q.id}`}
                          checked={isCorrect}
                          onChange={() => updateQuestion(q.id, { correctIndex: optIndex })}
                          aria-label={`Jawaban benar: pilihan ${OPTION_LETTERS[optIndex]}`}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition-colors ${
                            isCorrect ? "bg-emerald-500 text-white" : "bg-[#F7F3DF] text-slate-600 ring-1 ring-[#EADFA8] hover:ring-emerald-400"
                          }`}
                        >
                          {isCorrect ? <CircleCheck className="h-4 w-4" /> : OPTION_LETTERS[optIndex]}
                        </span>
                      </label>
                      <input
                        value={opt}
                        onChange={(e) =>
                          updateQuestion(q.id, { options: q.options.map((o, i) => (i === optIndex ? e.target.value : o)) })
                        }
                        placeholder={`Pilihan ${OPTION_LETTERS[optIndex]}`}
                        className={`${inputCls} ${isCorrect ? "border-emerald-300 bg-emerald-50/60" : ""}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeOption(q, optIndex)}
                        disabled={q.options.length <= MIN_QUIZ_OPTIONS}
                        className={iconBtnCls}
                        aria-label={`Hapus pilihan ${OPTION_LETTERS[optIndex]}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </fieldset>
              {q.options.length < MAX_QUIZ_OPTIONS && (
                <button type="button" onClick={() => updateQuestion(q.id, { options: [...q.options, ""] })} className={`${smallBtnCls} mt-2 ml-10`}>
                  <Plus className="h-3.5 w-3.5" />
                  Tambah pilihan
                </button>
              )}

              <input
                value={q.explanation}
                onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                placeholder="Pembahasan setelah menjawab (opsional)"
                className={`${inputCls} mt-3`}
              />
            </article>
          ))}

          <button
            type="button"
            onClick={addQuestion}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#EAB308]/60 py-3 text-sm font-extrabold text-amber-800 transition-colors hover:border-[#EAB308] hover:bg-[#FACC15]/10"
          >
            <ListChecks className="h-4 w-4" />
            {draft.quizQuestions.length === 0 ? "Buat kuis (opsional)" : "Tambah soal"}
          </button>
        </div>
      </Section>

      {courseId !== null && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={remove}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-700 hover:border-red-400 hover:bg-red-100 disabled:opacity-60"
          >
            {isDeleting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Hapus materi ini
          </button>
        </div>
      )}

      {/* ---------------- Bilah simpan ---------------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#EAB308] bg-[#FFFDF7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <p aria-live="polite" className="min-w-0 flex-1 text-sm font-semibold">
            {status && !isDirty ? (
              <span className={status.tone === "ok" ? "text-emerald-700" : "text-red-700"}>{status.text}</span>
            ) : status?.tone === "error" ? (
              <span className="text-red-700">{status.text}</span>
            ) : isDirty ? (
              <span className="text-amber-800">Ada perubahan yang belum disimpan.</span>
            ) : (
              <span className="text-slate-500">{courseId === null ? "Materi baru" : "Semua perubahan tersimpan."}</span>
            )}
          </p>
          {publishedSlug && courseId !== null && (
            <Link
              href={`/materi/${publishedSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2.5 text-sm font-bold text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              <ExternalLink className="h-4 w-4" />
              Lihat
            </Link>
          )}
          <button
            type="button"
            onClick={save}
            disabled={isSaving || uploading}
            title="Simpan (Ctrl+S)"
            className="btn-3d-blue inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#FACC15]" />}
            {isSaving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
