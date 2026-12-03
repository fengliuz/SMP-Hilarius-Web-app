import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BookOpen, LogOut, Settings2, ShieldCheck, StickyNote } from "lucide-react";
import { logoutAdmin } from "@/app/admin/actions";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth";

type AdminSection = "materi" | "papan";

interface AdminFrameProps {
  active: AdminSection;
  /** Path halaman ini, untuk kembali ke sini setelah login */
  path: string;
  title: string;
  description?: string;
  children: ReactNode;
}

const TABS: { key: AdminSection; label: string; href: string; icon: typeof BookOpen }[] = [
  { key: "materi", label: "Materi", href: "/admin/materi", icon: BookOpen },
  { key: "papan", label: "Papan Ide", href: "/admin", icon: StickyNote },
];

/**
 * Kerangka semua halaman admin. Isi (children) baru dirender setelah sesi
 * admin terverifikasi, jadi data admin tidak pernah terkirim ke pengunjung.
 */
export default function AdminFrame({ active, path, title, description, children }: AdminFrameProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      {/* Navbar membaca URL; halaman ber-param dinamis (mis. /admin/materi/[id]) perlu Suspense */}
      <Suspense fallback={<NavbarPlaceholder />}>
        <Navbar />
      </Suspense>

      <main className="flex flex-1 flex-col">
        <section className="border-b-4 border-[#EAB308] bg-gradient-to-b from-[#FCFBF0] to-[#F7F3DF]">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              <ShieldCheck className="h-4 w-4" />
              Admin Lab Informatika
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B] sm:text-3xl">{title}</h1>
            {description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">{description}</p>
            )}
          </div>
        </section>

        <section className="flex-1 py-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={<div className="h-64 animate-pulse rounded-3xl border border-[#EADFA8] bg-[#FFFDF7]" />}
            >
              <AdminGuard active={active} path={path}>
                {children}
              </AdminGuard>
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function NavbarPlaceholder() {
  return (
    <div aria-hidden className="sticky top-0 z-50 border-b border-[#EADFA8] bg-[#FCFBF0]/90">
      <div className="flex h-1.5 w-full">
        <div className="w-2/3 bg-[#1D4ED8]" />
        <div className="w-1/3 bg-[#EAB308]" />
      </div>
      <div className="h-16" />
    </div>
  );
}

async function AdminGuard({
  active,
  path,
  children,
}: {
  active: AdminSection;
  path: string;
  children: ReactNode;
}) {
  await connection(); // env & cookie selalu dicek saat request

  if (!isAdminConfigured()) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-6 text-sm leading-relaxed text-slate-700">
        <p className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
          <Settings2 className="h-5 w-5 text-[#1D4ED8]" />
          Admin belum diaktifkan
        </p>
        <p className="mt-2">
          Buat file <code className="rounded bg-[#F7F3DF] px-1.5 py-0.5 font-mono">.env.local</code> di folder
          proyek berisi <code className="rounded bg-[#F7F3DF] px-1.5 py-0.5 font-mono">ADMIN_PASSWORD=...</code>,
          lalu jalankan ulang server.
        </p>
      </div>
    );
  }

  if (!(await isAdmin())) {
    return <AdminLoginForm redirectTo={path} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Menu admin" className="flex flex-wrap gap-2">
          {TABS.map(({ key, label, href, icon: Icon }) => {
            const isActive = key === active;
            return (
              <Link
                key={key}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-all ${
                  isActive
                    ? "border-b-2 border-[#12348C] bg-[#1D4ED8] text-white"
                    : "border border-[#EADFA8] bg-[#FFFDF7] text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-[#FACC15]" : "text-[#1D4ED8]"}`} />
                {label}
              </Link>
            );
          })}
        </nav>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-[#EADFA8] bg-[#F7F3DF] px-4 py-2 text-sm font-bold text-[#1E293B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
