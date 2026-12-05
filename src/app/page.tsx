import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Code2,
  Compass,
  FileText,
  GraduationCap,
  Heart,
  HelpCircle,
  Laptop,
  Layers,
  Lightbulb,
  ShieldCheck,
  HandHeart,
} from "lucide-react";
import Footer from "@/components/Footer";
import Globe3D from "@/components/Globe3D";
import IconCube3D from "@/components/3d/IconCube3D";
import Navbar from "@/components/Navbar";
import Atom3D from "@/components/3d/Atom3D";
import {
  labInfo,
  labRules,
  labSoftwareList,
  schoolPhilosophy,
  type LabRule,
} from "@/data/mockData";
import {
  getDurationLabel,
  getGradeLabel,
  type GradeLevel,
} from "@/data/courseTypes";
import { getPublishedCourses } from "@/lib/courses";

function getGradeBadgeStyle(grade: GradeLevel | null) {
  switch (grade) {
    case "Kelas 7":
      return "bg-[#FEF9C3] text-amber-950 ring-1 ring-[#EAB308]";
    case "Kelas 8":
      return "bg-[#1D4ED8] text-white ring-1 ring-[#1D4ED8]";
    case "Kelas 9":
      return "bg-slate-900 text-[#FACC15] ring-1 ring-slate-900";
    default:
      return "bg-[#F6F2DC] text-slate-800 ring-1 ring-[#E4DEC0]";
  }
}

function getRuleCategoryStyle(category: LabRule["category"]) {
  switch (category) {
    case "Keselamatan":
      return "bg-[#FEF9C3] text-amber-950 ring-1 ring-[#EAB308]/60";
    case "Kebersihan":
      return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
    case "Perangkat":
      return "bg-blue-50 text-[#1D4ED8] ring-1 ring-blue-200";
    case "Etika":
      return "bg-[#F6F2DC] text-slate-800 ring-1 ring-[#E4DEC0]";
  }
}

const pillarIcons = [Heart, HandHeart, Lightbulb];

export default async function HomePage() {
  const allCourses = await getPublishedCourses();
  const pinned = allCourses.filter((course) => course.isPopular);
  // Bila belum ada yang ditandai "Materi Pilihan", tampilkan materi terbaru
  const popularCourses = (
    pinned.length > 0
      ? pinned
      : [...allCourses].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  ).slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF2] text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION: FOTO GEDUNG SEKOLAH BESAR + EFEK FADING + BOLA DUNIA 3D */}
        <section className="relative overflow-hidden border-b-4 border-[#EAB308] bg-[#FCFBF2] min-h-[calc(100vh-4rem)]">
          {/* Background Foto Sekolah */}
          <div aria-hidden="true" className="absolute inset-0">
            <Image
              src="/images/gedung-smp-st-hilarius.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-55"
            />
            {/* Fading horizontal dari kiri (#FCFBF2 pekat agar teks bersih) ke kanan */}
            <div className="absolute inset-0 bg-linear-to-r from-[#ffffffad] via-[#FCFBF2]/85 to-[#FCFBF2]/45" />
            {/* Fading vertikal atas & bawah agar menyatu lembut dengan latar halaman */}
            <div className="absolute inset-0 bg-linear-to-b from-[#FCFBF2]/75 via-transparent to-[#FCFBF2]" />
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
            {/* Kiri: Teks Pengantar & Tombol CTA 3D */}
            <div className="space-y-6 lg:col-span-7 ">
              <div className="inline-flex items-center gap-5 rounded-full border border-[#EAB308] bg-[#FEF9C3]/95 px-4 py-1.5 text-xs font-extrabold tracking-wide text-slate-900 shadow-xs backdrop-blur-xs">
                <GraduationCap className="h-10 w-4 text-[#1D4ED8]" />
                <span>{labInfo.schoolName}</span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Belajar Informatika Mandiri di{" "}
                <span className="relative inline-block text-[#1D4ED8]">
                  Lab SMP Hilarius
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-2.5 w-full rounded-full bg-[#FACC15]/85"
                  />
                </span>
              </h1>

              <p className="max-w-xl rounded-2xl bg-[#FCFBF2]/75 p-4 text-base leading-relaxed text-slate-800 backdrop-blur-xs sm:text-lg">
                Ruang Belajar Publik untuk kelas 7 , 8 , 9 SMP Hilarius. Akses Jaringan Lokal dalam Lab dan mulai memahami materi
                secara mandiri melalui web <span className="font-bold text-[#1D4ED8]"> hilarius.com</span> ataupun Akses Jaringan internet dan akses situs melalui <span className="font-bold texx text-[#FACC15]">{"hilarius.vercel.app"}</span>
              </p>

              {/* Tombol CTA 3D */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/materi"
                  className="btn-3d-blue inline-flex items-center gap-2.5 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#FCFBF2] sm:text-base"
                >
                  <BookOpen className="h-5 w-5 text-[#FACC15]" />
                  <span>Mulai Belajar Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="#tentang"
                  className="btn-3d-yellow inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3.5 text-sm font-extrabold text-slate-900 hover:bg-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:ring-offset-2 focus:ring-offset-[#FCFBF2] sm:text-base"
                >
                  <Compass className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Tentang Sekolah</span>
                </Link>
              </div>
            </div>

            {/* Kanan: Bola Dunia 3D Interaktif + Ikon 3D Buku & Komputer */}
            <div className="lg:col-span-5">
              <Globe3D ></Globe3D>
              <IconCube3D className="min-w-1"></IconCube3D>
            </div>
          </div>
        </section>

        {/* 2. SECTION TENTANG & FILOSOFI SEKOLAH */}
        <section
          id="tentang"
          className="border-b border-[#E4DEC0] bg-[#F6F2DC]/85 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              {/* Kiri: Kartu 3D Kedua Logo Sekolah & Yayasan + Semboyan */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-md">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-[#1D4ED8]"
                  />
                  <div className="relative overflow-hidden rounded-3xl border-2 border-[#EAB308] bg-[#FCFBF2] p-6 shadow-md sm:p-7">
                    <div className="mb-5 text-center">
                      <span className="inline-block a. rounded-full bg-[#FEF9C3] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 ring-1 ring-[#EAB308]">
                        Identitas &amp; Naungan Sekolah
                      </span>
                    </div>

                    {/* Kedua Logo Berdampingan */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="hover:scale-110 transition flex flex-col items-center rounded-2xl border border-[#E4DEC0] bg-white p-4 text-center shadow-xs">
                        <div className="relative h-24 w-24 ">
                          <Image
                            src="/images/logo-yayasan.png"
                            alt="Logo Yayasan Tunas Karya Keuskupan Pangkalpinang"
                            fill
                            sizes="96px"
                            className="object-contain "
                          />
                        </div>
                        <p className="mt-3 text-xs font-extrabold text-[#1D4ED8]">
                          Yayasan Tunas Karya
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                          Keuskupan Pangkalpinang
                        </p>
                      </div>

                      <div className="hover:scale-110 transition flex flex-col items-center rounded-2xl border border-[#E4DEC0] bg-white p-4 text-center shadow-xs">
                        <div className="relative h-24 w-24">
                          <Image
                            src="/images/logo-hilarius.png"
                            alt="Logo SMP Santo Hilarius Parittiga"
                            fill
                            sizes="96px"
                            className="object-contain"
                          />
                        </div>
                        <p className="mt-3 text-xs font-extrabold text-slate-900">
                          SMP St. Hilarius
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                          Parittiga · Bangka Barat
                        </p>
                      </div>
                    </div>

                    {/* Pita Motto Sekolah */}
                    <div className="hover:-translate-y-1.5 transition mt-5 rounded-2xl border-b-4 border-[#CA8A04] bg-[#FACC15] px-4 py-3 text-center">
                      <p className="text-sm font-extrabold uppercase tracking-widest text-slate-900">
                        &ldquo;{schoolPhilosophy.motto}&rdquo;
                      </p>
                      <p className="text-xs font-bold text-[#1D4ED8]">
                        {schoolPhilosophy.mottoMeaning}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kanan: Filosofi Sekolah & 3 Pilar Nilai */}
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3.5 py-1 text-xs font-extrabold text-white shadow-xs">
                    <Compass className="h-3.5 w-3.5 text-[#FACC15]" />
                    <span>Tentang &amp; Filosofi Sekolah</span>
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {schoolPhilosophy.headline}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {schoolPhilosophy.summary}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {schoolPhilosophy.pillars.map((pillar, idx) => {
                    const IconComp = pillarIcons[idx % pillarIcons.length];
                    return (
                      <div
                        key={pillar.id}
                        className="card-3d flex flex-col justify-between rounded-2xl border border-[#E4DEC0] bg-[#FCFBF2] p-4"
                      >
                        <div>
                          <div className="mb-3 flex items-center justify-between">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-b-2 border-[#12348C] bg-[#1D4ED8] text-white">
                              <IconComp className="h-4 w-4 text-[#FACC15]" />
                            </span>
                            <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950 ring-1 ring-[#EAB308]/60">
                              {pillar.latinTag}
                            </span>
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900">
                            {pillar.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PERANGKAT LUNAK PEMBELAJARAN */}
        {/* <section
          id="perangkat-lunak"
          className="border-b border-[#E4DEC0] bg-[#FCFBF2] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF9C3] px-3.5 py-1 text-xs font-extrabold text-slate-900 ring-1 ring-[#EAB308]">
                  <Laptop className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Alat &amp; Aplikasi Praktikum</span>
                </div>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Perangkat Lunak yang Dipelajari
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Dari pemrograman blok visual hingga pengembangan web, setiap
                aplikasi mendukung materi praktik dari Kelas 7 sampai Kelas 9.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {labSoftwareList.map((sw) => (
                <div
                  key={sw.id}
                  className="card-3d flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4DEC0] bg-[#F6F2DC]"
                >
                  <div>
                    <div className="flex h-1.5 w-full">
                      <div className="w-1/2 bg-[#1D4ED8]" />
                      <div className="w-1/2 bg-[#EAB308]" />
                    </div>
                    <div className="p-5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                          {sw.category}
                        </span>
                        <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-slate-900 ring-1 ring-[#EAB308]/60">
                          {sw.badge}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {sw.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">
                        {sw.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section> */}

        {/* 4. PRATINJAU MATERI POPULER */}
        <section className="border-b border-[#E4DEC0] bg-[#F6F2DC]/85 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3.5 py-1 text-xs font-extrabold text-white shadow-xs">
                  <Code2 className="h-3.5 w-3.5 text-[#FACC15]" />
                  <span>Materi Pilihan Kelas 7, 8 &amp; 9</span>
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Pratinjau Materi Populer
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-700 sm:text-base">
                  Pilih topik sesuai jenjang kelasmu dan mulai pelajari bab demi
                  bab lengkap dengan contoh kode serta latihan soal.
                </p>
              </div>

              <Link
                href="/materi"
                className="btn-3d-yellow inline-flex items-center gap-2 self-start rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-extrabold text-slate-900 hover:bg-[#EAB308] sm:self-auto"
              >
                <span>Lihat Semua Materi</span>
                <ArrowRight className="h-4 w-4 text-[#1D4ED8]" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {popularCourses?.map((course) => (
                <article
                  key={course.id}
                  className="card-3d group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E4DEC0] bg-[#FCFBF2]"
                >
                  <div>
                    <div className="h-2 w-full bg-gradient-to-r from-[#1D4ED8] via-[#1D4ED8] to-[#EAB308]" />
                    <div className="p-5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-extrabold ${getGradeBadgeStyle(
                            course.grade
                          )}`}
                        >
                          {getGradeLabel(course.grade)}
                        </span>
                        {course.category && (
                          <span className="text-xs font-bold text-[#1D4ED8]">
                            {course.category}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#1D4ED8]">
                        {course.title}
                      </h3>

                      {course.summary && (
                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                          {course.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 border-t border-[#E4DEC0] bg-[#F6F2DC]/55 p-5">
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {getDurationLabel(course) ?? "Fleksibel"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {course.chapters.length} Bab
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-[#CA8A04]" />
                        {course.practiceFiles.length} File Praktik
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <HelpCircle className="h-3.5 w-3.5 text-[#CA8A04]" />
                        {course.quizQuestions.length} Soal Latihan
                      </span>
                    </div>

                    <Link
                      href={`/materi/${course.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-b-2 border-[#12348C] bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-[#1E40AF]"
                    >
                      <span>Buka Materi</span>
                      <ArrowRight className="h-4 w-4 text-[#FACC15]" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. TATA TERTIB LAB */}
        <section id="tata-tertib" className="bg-[#FCFBF2] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9C3] px-3.5 py-1 text-xs font-extrabold text-slate-900 ring-1 ring-[#EAB308]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Pedoman Bersama di Ruang Lab</span>
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Tata Tertib Lab Informatika
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
                Mari jaga kebersihan, kenyamanan, dan keawetan perangkat di
                ruang laboratorium bersama-sama.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {labRules.map((rule) => (
                <div
                  key={rule.id}
                  className="card-3d rounded-2xl border border-[#E4DEC0] bg-[#F6F2DC] p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-b-2 border-[#CA8A04] bg-[#FACC15] text-sm font-extrabold text-slate-900">
                      {rule.number}
                    </span>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {rule.title}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getRuleCategoryStyle(
                            rule.category
                          )}`}
                        >
                          {rule.category}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {rule.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
