import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Settings2, ShieldCheck } from "lucide-react";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminNotesPanel from "@/components/admin/AdminNotesPanel";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth";
import { getNotes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Admin | Lab Informatika SMP St. Hilarius Parittiga",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />

      <main className="flex flex-1 flex-col">
        <section className="border-b-4 border-[#EAB308] bg-gradient-to-b from-[#FCFBF0] to-[#F7F3DF]">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
            <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
              <ShieldCheck className="h-8 w-8 text-[#1D4ED8]" />
              Admin{" "}
              <span className="relative inline-block text-[#1D4ED8]">
                Lab Informatika
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FACC15]/80"
                />
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              Moderasi Papan Ide: hapus catatan yang kurang pantas agar papan tetap
              nyaman dan positif untuk semua siswa.
            </p>
          </div>
        </section>

        <section className="flex-1 py-10">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="h-64 animate-pulse rounded-3xl border border-[#EADFA8] bg-[#FFFDF7]" />
              }
            >
              <AdminGate />
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

async function AdminGate() {
  await connection(); // selalu cek saat request (env & cookie bisa berubah)
  if (!isAdminConfigured()) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-6 text-sm leading-relaxed text-slate-700">
        <p className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
          <Settings2 className="h-5 w-5 text-[#1D4ED8]" />
          Admin belum diaktifkan
        </p>
        <p className="mt-2">
          Buat file <code className="rounded bg-[#F7F3DF] px-1.5 py-0.5 font-mono">.env.local</code>{" "}
          di folder proyek berisi{" "}
          <code className="rounded bg-[#F7F3DF] px-1.5 py-0.5 font-mono">ADMIN_PASSWORD=...</code>,
          lalu jalankan ulang server.
        </p>
      </div>
    );
  }

  if (!(await isAdmin())) {
    return <AdminLoginForm />;
  }

  const notes = await getNotes();
  return <AdminNotesPanel notes={notes} />;
}
