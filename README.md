This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Database (SQLite + Drizzle) & Admin

1. Salin `.env.example` menjadi `.env.local`, lalu isi `ADMIN_PASSWORD`.
2. Siapkan database (migrasi + materi & catatan contoh bila masih kosong):
   ```bash
   bun run db:setup
   ```
   File database tersimpan di `data/lab.db` (tidak ikut di-commit). Migrasi juga
   dijalankan otomatis saat aplikasi pertama kali membaca database.
3. Jalankan `bun run dev` (atau `bun run build && bun run start` untuk PC server lab).

- Papan Ide: `/notes` — catatan tersimpan permanen dan diperbarui otomatis tiap 30 detik.
- Kelola materi: `/admin/materi` — buat, ubah, hapus materi. Hanya judul yang wajib; bab, file praktikum
  (unggah ke `data/uploads`, diunduh lewat `/berkas/...`), dan kuis semuanya opsional.
- Moderasi: `/admin` — masuk dengan `ADMIN_PASSWORD`, lalu hapus catatan yang kurang pantas.
- Ubah skema di `src/db/schema.ts`, lalu jalankan `bun run db:generate` untuk membuat file migrasi baru.
- `bun run db:studio` membuka Drizzle Studio untuk melihat isi database.
- Pasang di server lab (Debian + nginx + HTTPS self-signed): lihat [DEPLOY.md](DEPLOY.md).
