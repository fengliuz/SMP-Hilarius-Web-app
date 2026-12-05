# AGENTS.md - Portal & E-Learning Lab Informatika SMP St. Hilarius Parittiga

## 1. Gambaran Umum Proyek
Aplikasi web intranet (jaringan lokal/LAN) untuk **Lab Informatika SMP St. Hilarius Parittiga** (di bawah naungan **Yayasan Tunas Karya**). Berfungsi sebagai portal informasi, media pembelajaran mandiri (*self-paced learning*) dengan kuis interaktif di tiap materi, serta papan aspirasi/ide publik siswa (`/notes`). Tanpa akun siswa dan tanpa sistem penilaian resmi.

## 2. Tech Stack & Arsitektur
- **Framework:** Next.js (App Router) dengan TypeScript.
- **Styling:** Tailwind CSS + Lucide React.
- **Grafis 3D / Visual:** Elemen 3D interaktif atau animasi CSS/Canvas ringan yang bisa berjalan 100% offline tanpa CDN eksternal (contoh: bola dunia 3D wireframe/interaktif berbasis HTML5 Canvas / CSS 3D).
- **Database (Fase 2):** SQLite dengan Drizzle ORM (`@libsql/client`).
- **Aset Lokal (`public/images/`):**
  - `/images/gedung-sekolah.jpg` (Foto fasad gedung SMP St. Hilarius Parittiga)
  - `/images/logo-yayasan.png` (Logo Yayasan Tunas Karya)
  - `/images/logo-sekolah.png` (Logo SMP Santo Hilarius - *Scientia Ad Virtutem*)

## 3. Prinsip Desain & Identitas Visual Sekolah
- **Bahasa:** 100% Bahasa Indonesia yang bersih, edukatif, dan ramah pelajar SMP.
- **Palet Warna (Mengikuti Fasad Gedung & Logo Sekolah):**
  - **Latar Utama:** Putih pucat kekuningan / krem hangat (`#FCFBF0` dan `#F7F3DF`) sebagai dasar seluruh halaman.
  - **Permukaan Kartu:** Putih gading (`#FFFDF7`) dengan aksen bayangan lembut (*soft 3D elevation*) dan border kuning-krem (`#EADFA8`).
  - **Warna Primer (Biru Sekolah):** Biru kobalt/royal (`#1D4ED8` / `#1E40AF`) untuk struktur utama, tombol primer, tipografi judul penting, dan elemen navigasi.
  - **Warna Aksen (Kuning Sekolah):** Kuning cerah/emas (`#FACC15` / `#EAB308` dengan teks `#1E293B`) harus terasa hidup dan seimbang sebagai aksen bingkai, sorotan judul, garis pemisah, dan tombol aksi sekunder.
- **Aturan Kebersihan UI (Anti-Clutter):**
  - **DILARANG** menampilkan badge/pil teknis yang tidak perlu seperti *"Lab Terbuka untuk Praktikum"*, *"Akses Internet LAN"*, *"Edisi..."*, *"Jumlah PC"*, atau *"100% Lokal"*.
  - Fokus pada tipografi yang lega, bersih, elegan, dan berdimensi (efek *glassmorphism* lembut, bayangan 3D halus, dan kartu interaktif).

## 4. Struktur Halaman & Fitur
### Fase 1 (UI & Data Statis)
1. `/` (**Landing Page**):
   - **Navbar:** Menampilkan kedua logo (`/images/logo-yayasan.png` dan `/images/logo-sekolah.png`), nama **Lab Informatika SMP St. Hilarius Parittiga**, menu (`Beranda`, `Tentang`, `Katalog Materi`, `Papan Ide`), dan tombol utama `"Mulai Belajar"`.
   - **Hero Section (Full-Width dengan Background Gedung & Bola Dunia 3D):**
     - Latar belakang besar menggunakan `/images/gedung-sekolah.jpg` dengan efek *fading* (gradasi halus menyatu ke warna latar putih pucat kekuningan `#FCFBF0` di bagian bawah dan samping).
     - Tanpa badge status teknis; fokus pada judul besar yang berwibawa, subjudul singkat, tombol CTA biru & kuning, serta visual **Bola Dunia 3D (Interactive/Animated 3D Globe)** bernuansa biru-kuning yang melambangkan wawasan teknologi global.
   - **Section 2: Tentang & Filosofi Sekolah (Sebelum Pratinjau Materi):**
     - Memadukan nilai pendidikan **Yayasan Tunas Karya** dan semboyan **SMP Santo Hilarius** (*"Scientia Ad Virtutem"* — Ilmu Pengetahuan Menuju Kebajikan).
     - Menampilkan kedua logo secara elegan dengan kartu berkesan 3D bersih yang menjelaskan filosofi pembelajaran di Lab Informatika: memanfaatkan teknologi secara bijak, kreatif, dan berkarakter.
   - **Section 3: Materi Pembelajaran Pilihan:** 3–4 kartu materi unggulan dengan aksen kuning-biru yang mengarah ke `/materi`.
   - **Section 4: Tata Tertib Singkat Lab:** Daftar aturan penggunaan lab yang ringkas (tanpa tabel jadwal pemakaian kelas).
   - **Footer:** Identitas SMP St. Hilarius Parittiga, Yayasan Tunas Karya, dan navigasi ringkas.
2. `/materi` (**Katalog Materi**):
   - Filter jenjang (`Semua`, `Kelas 7`, `Kelas 8`, `Kelas 9`), pencarian judul, dan info jumlah bab + kuis.
3. `/materi/[slug]` (**Halaman Detail Materi + Kuis Latihan**):
   - Navigasi bab di sisi kiri, konten materi, `CodeBlock.tsx` (tombol salin kode), tombol unduh file praktikum, dan `QuizSection.tsx` (kuis pilihan ganda interaktif + pembahasan instan + tombol ulangi kuis).
4. `/notes` (**Papan Ide & Catatan Siswa - UI Fase 1 / SQLite Fase 2**):
   - Konsep *sticky notes* / papan kartu publik berwarna krem, kuning lembut, dan biru muda di mana siapa saja (murid/pengunjung lab) dapat menuliskan ide, pesan, atau gagasan kreatif, lalu mencantumkan **Nama** atau memilih **Anonim (Anonymous)** untuk langsung ditampilkan di papan bersama.

### Fase 2 (Database SQLite & Admin)
- Menghubungkan `/materi`, `/notes` (simpan catatan publik secara permanen ke SQLite), dan `/admin` (CRUD materi, kuis, serta moderasi hapus catatan `/notes` jika diperlukan).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.



#INFO PENTING BAGI AI 
SETELAH MERANCANG WEB , SAYA PADA PLAN AWAL HANYA INGIN DEPLOY DI DEBIAN SERVER LOKAL , DAN MEMASANG MENGGUNANAKAN NGINX SERTA BIND9 SILAHKAN PERHATIKAN LANGKAH DEPLOY.md yang telah saya buat
LALU SAYA BERUBAH PIKIRAN UNTUK COBA DEPLOY KE INTERNET SECARA GRATIS VIA VERCEL DAN TERNYATA BISA MENGGUNAKAN TURSO GRATIS DAN SAYA MIGRASIKAN PENYIMPANAN DATA DARI SQLITE MANDIRI KE TURSO
YANG SAYA UBAH KEMARIN DARI KODE ITU @/db/index.ts dan @/scripts/db-setup.ts

<!-- END:nextjs-agent-upgrade -->
