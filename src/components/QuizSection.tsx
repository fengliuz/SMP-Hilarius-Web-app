"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { QuizQuestion } from "@/data/courseTypes";

interface QuizSectionProps {
  questions: QuizQuestion[];
  courseTitle?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export default function QuizSection({
  questions,
  courseTitle,
}: QuizSectionProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((total, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? total + 1 : total;
  }, 0);
  const allAnswered =
    questions.length > 0 && answeredCount === questions.length;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIndex };
    });
  };

  const handleReset = () => {
    setSelectedAnswers({});
  };

  return (
    <section
      id="kuis-latihan"
      aria-labelledby="judul-kuis-latihan"
      className="rounded-2xl border-2 border-[#EADFA8] bg-[#FFFDF7] p-5 shadow-[0_12px_30px_-14px_rgba(29,78,216,0.16)] sm:p-7"
    >
      {/* Header Kuis & Ringkasan Skor */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#EADFA8] pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#1E293B] ring-1 ring-[#EAB308]">
            <HelpCircle className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>Latihan Pemahaman Mandiri</span>
          </span>
          <h2
            id="judul-kuis-latihan"
            className="mt-2.5 text-xl font-extrabold text-[#1E293B] sm:text-2xl"
          >
            Kuis Latihan{courseTitle ? `: ${courseTitle}` : ""}
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Pilih satu jawaban pada setiap soal untuk langsung melihat hasil dan
            pembahasannya. Latihan ini bersifat mandiri dan tidak direkam ke
            server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Skor Sementara
            </p>
            <p className="text-base font-extrabold text-[#1D4ED8]">
              {correctCount} dari {questions.length} benar
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={answeredCount === 0}
            className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-[#EAB308] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:text-sm"
          >
            <RotateCcw className="h-4 w-4 text-[#1D4ED8]" />
            <span>Ulangi Kuis</span>
          </button>
        </div>
      </div>

      {/* Daftar Soal Pilihan Ganda */}
      <div className="mt-6 space-y-6">
        {questions.map((item, qIndex) => {
          const chosenIndex = selectedAnswers[item.id];
          const isAnswered = chosenIndex !== undefined;
          const isCorrect = chosenIndex === item.correctIndex;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#EADFA8] bg-[#FCFBF0] p-4 sm:p-5"
            >
              <div className="mb-3 flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-xs font-extrabold text-white">
                  {qIndex + 1}
                </span>
                <h3 className="text-sm font-bold leading-relaxed text-[#1E293B] sm:text-base">
                  {item.question}
                </h3>
              </div>

              <div className="grid gap-2.5 sm:pl-10">
                {item.options.map((optionText, optIndex) => {
                {console.log(optionText)}
                  const isThisChosen = chosenIndex === optIndex;
                  const isThisCorrect = item.correctIndex === optIndex;

                  let optionStyle =
                    "border-[#EADFA8] bg-[#FFFDF7] text-[#1E293B] hover:border-[#1D4ED8] hover:bg-[#F7F3DF]";
                  let badgeStyle =
                    "bg-[#F7F3DF] text-[#1E293B] border border-[#EADFA8]";

                  if (isAnswered) {
                    if (isThisCorrect) {
                      optionStyle =
                        "border-emerald-500 bg-emerald-50 text-emerald-950";
                      badgeStyle =
                        "bg-emerald-600 text-white border border-emerald-600";
                    } else if (isThisChosen && !isThisCorrect) {
                      optionStyle =
                        "border-rose-400 bg-rose-50 text-rose-950";
                      badgeStyle =
                        "bg-rose-600 text-white border border-rose-600";
                    } else {
                      optionStyle =
                        "border-[#EADFA8]/70 bg-[#FFFDF7]/60 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={optionText}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(item.id, optIndex)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all sm:text-sm ${optionStyle} ${
                        !isAnswered ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${badgeStyle}`}
                        >
                          {OPTION_LETTERS[optIndex]}
                        </span>
                        <span>{optionText}</span>
                      </span>

                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && isThisChosen && !isThisCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Umpan Balik & Pembahasan Langsung */}
              {isAnswered && (
                <div
                  className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed sm:ml-10 sm:text-sm ${
                    isCorrect
                      ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                      : "border-amber-300 bg-[#FEF9C3]/75 text-[#1E293B]"
                  }`}
                >
                  <p className="font-extrabold">
                    {isCorrect
                      ? "Tepat sekali!"
                      : `Belum tepat — jawaban benar adalah opsi ${
                          OPTION_LETTERS[item.correctIndex]
                        }.`}
                  </p>
                  {item.explanation && (
                    <p className="mt-1">
                      <span className="font-bold">Pembahasan:</span>{" "}
                      {item.explanation}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ringkasan Akhir Setelah Semua Soal Dijawab */}
      {allAnswered && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-[#1D4ED8] bg-[#F7F3DF] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8] text-[#FACC15]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Latihan Selesai: {correctCount} dari {questions.length} Soal
                Benar
              </h3>
              <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
                {correctCount === questions.length
                  ? "Hebat! Kamu sudah memahami seluruh konsep pada materi ini."
                  : "Bagus! Kamu bisa membaca kembali pembahasan di atas atau mengulangi kuis kapan saja."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="btn-3d-blue inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF] sm:text-sm"
          >
            <RotateCcw className="h-4 w-4 text-[#FACC15]" />
            <span>Ulangi Kuis</span>
          </button>
        </div>
      )}
    </section>
  );
}
