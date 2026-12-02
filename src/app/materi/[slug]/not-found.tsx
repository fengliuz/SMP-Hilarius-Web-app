import Link from "next/link";
import { ArrowLeft, BookX } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function MateriNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md rounded-2xl border-2 border-[#EADFA8] bg-[#FFFDF7] p-8 text-center shadow-[0_14px_32px_-14px_rgba(29,78,216,0.18)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#1D4ED8] ring-1 ring-[#EAB308]">
            <BookX className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#1E293B]">
            Materi Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Maaf, materi yang kamu cari tidak tersedia atau alamat halamannya
            keliru. Silakan pilih materi dari daftar katalog.
          </p>
          <Link
            href="/materi"
            className="btn-3d-blue mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
          >
            <ArrowLeft className="h-4 w-4 text-[#FACC15]" />
            <span>Kembali ke Katalog Materi</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
