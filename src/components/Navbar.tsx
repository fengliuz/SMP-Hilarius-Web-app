"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BookOpen, Menu, X } from "lucide-react";
import { labInfo } from "@/data/mockData";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/#tentang" },
  { label: "Katalog Materi", href: "/materi" },
  { label: "Papan Ide", href: "/notes" },
  { label: "Tata Tertib", href: "/#tata-tertib" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E4DEC0] bg-[#FCFBF2]/95 backdrop-blur-md">
      {/* Garis aksen arsitektur sekolah: Biru & Kuning */}
      <div className="flex h-1.5 w-full">
        <div className="w-2/3 bg-[#1D4ED8]" />
        <div className="w-1/3 bg-[#EAB308]" />
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Kedua Logo Sekolah & Yayasan */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex items-center gap-1.5">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border-none   p-1 shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5">
              <Image
                src="/images/logo-yayasan.png"
                alt="Logo Yayasan Tunas Karya Keuskupan Pangkalpinang"
                fill
                sizes="40px"
                className="object-fit p-0.5"
              />
            </div>
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-none p-1 shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5">
              <Image
                src="/images/logo-hilarius.png"
                alt="Logo SMP Santo Hilarius Parittiga"
                fill
                sizes="40px"
                className="object-contain p-0.5"
              />
            </div>
          </div>

          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
              {labInfo.labName}
            </span>
            <span className="block text-[11px] font-bold text-[#1D4ED8] sm:text-xs">
              {labInfo.schoolName}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-bold transition-all ${
                  active
                    ? "bg-[#FEF9C3] text-[#1D4ED8] ring-1 ring-[#EAB308]/60"
                    : "text-slate-700 hover:bg-[#F6F2DC] hover:text-[#1D4ED8]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Quick CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/materi"
            className="btn-3d-blue hidden items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#FCFBF2] sm:inline-flex"
          >
            <BookOpen className="h-4 w-4 text-[#FACC15]" />
            <span>Mulai Belajar</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DEC0] bg-[#F6F2DC] text-slate-800 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4DEC0] bg-[#F6F2DC] px-4 py-4 lg:hidden">
          <nav aria-label="Navigasi Seluler" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
                    active
                      ? "bg-[#FEF9C3] text-[#1D4ED8] ring-1 ring-[#EAB308]/60"
                      : "text-slate-800 hover:bg-[#FCFBF2] hover:text-[#1D4ED8]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/materi"
              onClick={() => setMobileOpen(false)}
              className="btn-3d-blue mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
            >
              <BookOpen className="h-4 w-4 text-[#FACC15]" />
              <span>Mulai Belajar</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
