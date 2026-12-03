import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { DatabaseZap, Lightbulb, MessageCircleQuestion, Sparkles } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import NotesBoard from "@/components/NotesBoard";
import NetworkNodes3D from "@/components/3d/NetworkNodes3D";
import { getNotes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Papan Ide | Lab Informatika SMP St. Hilarius Parittiga",
  description:
    "Papan ide dan catatan bersama siswa Lab Informatika SMP Santo Hilarius Parittiga. Bagikan ide, pertanyaan, atau pesan positif dengan sopan.",
};

const highlights = [
  { icon: Lightbulb, text: "Ide kreatif untuk lab & kelas" },
  { icon: MessageCircleQuestion, text: "Pertanyaan seputar materi" },
  { icon: Sparkles, text: "Pesan positif untuk teman" },
];

export default function NotesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />

      <main className="flex flex-1 flex-col">
        {/* Header Halaman */}
        <section className="relative overflow-hidden border-b-4 border-[#EAB308] bg-gradient-to-b from-[#FCFBF0] to-[#F7F3DF]">
          <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8">
            <div className="space-y-4 lg:col-span-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
                Papan Ide{" "}
                <span className="relative inline-block text-[#1D4ED8]">
                  Siswa Hilarius
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FACC15]/80"
                  />
                </span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
                Punya ide seru, pertanyaan tentang materi, atau ingin
                menyemangati teman? Tempelkan di papan ini! Semua orang di Lab
                Informatika bisa membacanya. Tulis dengan sopan, boleh memakai
                nama atau sebagai anonim.
              </p>

              <ul className="flex flex-wrap gap-2.5 pt-1">
                {highlights.map(({ icon: Icon, text }) => (
                  <li
                    key={text}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#FFFDF7] px-3.5 py-2 text-xs font-bold text-[#1E293B] shadow-[0_3px_0_0_#EADFA8] sm:text-sm"
                  >
                    <Icon className="h-4 w-4 text-[#1D4ED8]" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden lg:col-span-4 lg:block">
              <NetworkNodes3D size={280} label="Ilustrasi ide-ide yang saling terhubung" />
            </div>
          </div>
        </section>

        <Suspense fallback={<NotesBoardSkeleton />}>
          <NotesBoardFromDb />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

/** Membaca catatan dari tabel SQLite `notes` saat request masuk. */
async function NotesBoardFromDb() {
  await connection(); // di luar try: sinyal "tunggu request" dari Next tidak boleh tertangkap
  let notes;
  try {
    notes = await getNotes();
  } catch (error) {
    console.error("Gagal membaca papan catatan:", error);
    return (
      <section className="flex-1 bg-[#FCFBF0] py-12">
        <div className="mx-4 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-8 text-center shadow-xs sm:mx-auto sm:max-w-xl">
          <DatabaseZap className="mx-auto h-10 w-10 text-[#1D4ED8]" />
          <p className="mt-3 text-lg font-extrabold text-[#1E293B]">Papan belum bisa dimuat</p>
          <p className="mt-1.5 text-sm text-slate-600">
            Database catatan sedang tidak dapat diakses. Coba muat ulang halaman ini, atau beri
            tahu guru/pengelola lab.
          </p>
        </div>
      </section>
    );
  }
  return <NotesBoard notes={notes} />;
}

function NotesBoardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Memuat papan catatan"
      className="flex-1 bg-[#FCFBF0] py-10 sm:py-12"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="h-[560px] animate-pulse rounded-3xl border border-[#EADFA8] bg-[#FFFDF7] lg:col-span-4" />
        <div className="space-y-6 lg:col-span-8">
          <div className="h-16 animate-pulse rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]" />
          <div className="grid gap-5 rounded-3xl border border-[#EADFA8] bg-[#F7F3DF] p-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-lg bg-[#FFF8E6]" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
