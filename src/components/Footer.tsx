import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, ShieldCheck } from "lucide-react";
import { labInfo } from "@/data/mockData";
import IconCube3D from "./3d/IconCube3D";
export default function Footer() {
  return (
    <footer className="border-t-4 border-[#EAB308] bg-[#F6F2DC] text-slate-700">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identitas Lab, Kedua Logo & Lokasi */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-[#E4DEC0] bg-white p-1 shadow-xs">
                  <Image
                    src="/images/logo-yayasan.png"
                    alt="Logo Yayasan Tunas Karya"
                    fill
                    sizes="44px"
                    className="object-contain p-0.5"
                  />
                </div>
                <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-[#E4DEC0] bg-white p-1 shadow-xs">
                  <Image
                    src="/images/logo-hilarius.png"
                    alt="Logo SMP Santo Hilarius"
                    fill
                    sizes="44px"
                    className="object-contain p-0.5"
                  />
                </div>
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  {labInfo.labName}
                </h2>
                <p className="text-xs font-bold text-[#1D4ED8]">
                  {labInfo.schoolName}
                </p>
                <p className="text-[11px] font-medium text-slate-600">
                  {labInfo.foundationName}
                </p>
              </div>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-slate-700">
              Portal pembelajaran mandiri Informatika untuk siswa Kelas 7, 8, dan
              9 SMP Santo Hilarius Parittiga dengan semangat{" "}
              <span className="font-bold italic text-[#1D4ED8]">
                Amare et Servire
              </span>
              .
            </p>

            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>
                  <strong className="font-bold text-slate-900">
                    {labInfo.location}
                  </strong>
                  <br />
                  {labInfo.address}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                <span>{labInfo.operatingHours}</span>
              </div>
            </div>
          </div>

          {/* Tautan Cepat */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Navigasi Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="font-semibold text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/#tentang"
                  className="font-semibold text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  Tentang &amp; Filosofi Sekolah
                </Link>
              </li>
              <li>
                <Link
                  href="/materi"
                  className="font-semibold text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  Katalog Materi (Kelas 7–9)
                </Link>
              </li>
              <li>
                <Link
                  href="/notes"
                  className="font-semibold text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  Papan Ide &amp; Catatan Siswa
                </Link>
              </li>
              <li>
                <Link
                  href="/#tata-tertib"
                  className="font-semibold text-slate-700 transition-colors hover:text-[#1D4ED8]"
                >
                  Tata Tertib Lab
                </Link>
              </li>
            </ul>
          </div>

          {/* Pengelola Lab */}
          <div className="space-y-4 md:col-span-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Pengelola Laboratorium
            </h3>

            <div className="rounded-2xl border border-[#E4DEC0] bg-[#FCFBF2] p-4 shadow-xs">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
                <span>Dikelola oleh:</span>
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                {labInfo.maintainers.map((item) => (
                  <p key={item}>• {item}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E4DEC0] pt-6 text-xs text-slate-600 sm:flex-row sm:items-center">
          <p>
            © 2026 Lab Informatika {labInfo.schoolName}. Untuk keperluan
            pembelajaran internal sekolah.
          </p>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-6 rounded-full bg-[#1D4ED8]" />
            <span className="h-2.5 w-6 rounded-full bg-[#EAB308]" />
          </div>
        </div>
      </div>
    </footer>
  );
}
