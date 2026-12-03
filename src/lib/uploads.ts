import "server-only";

import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Penyimpanan file praktikum yang diunggah admin.
 * Disimpan di luar folder build (default ./data/uploads, sebelahan dengan
 * database) agar tidak hilang saat aplikasi di-build ulang.
 * Diakses publik lewat /berkas/<bulan>/<nama-file>.
 */
export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./data/uploads");
export const UPLOAD_URL_PREFIX = "/berkas";
export const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 25);
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

// File yang bisa langsung dieksekusi di Windows tidak boleh diunggah.
const BLOCKED_EXTENSIONS = new Set(["exe", "msi", "bat", "cmd", "com", "scr", "ps1", "vbs", "dll", "lnk"]);

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function safeFileName(name: string) {
  const base = path.basename(name).normalize("NFKD").replace(/[̀-ͯ]/g, "");
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^[._]+/, "").slice(-100);
  return cleaned || "berkas";
}

export function getExtension(name: string) {
  const ext = path.extname(name).slice(1).toLowerCase();
  return ext;
}

export async function saveUpload(file: File) {
  if (file.size === 0) throw new UploadError("File kosong.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(`Ukuran file maksimal ${MAX_UPLOAD_MB} MB.`);

  const fileName = safeFileName(file.name);
  const ext = getExtension(fileName);
  if (BLOCKED_EXTENSIONS.has(ext)) throw new UploadError(`File .${ext} tidak diizinkan.`);

  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const storedName = `${randomBytes(4).toString("hex")}-${fileName}`;
  const dir = path.join(UPLOAD_DIR, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, storedName), Buffer.from(await file.arrayBuffer()));

  return {
    url: `${UPLOAD_URL_PREFIX}/${folder}/${storedName}`,
    fileName,
    fileType: ext ? ext.toUpperCase().slice(0, 8) : undefined,
    fileSize: formatFileSize(file.size),
  };
}

/** Ubah segmen URL menjadi path file di dalam UPLOAD_DIR (tolak ../ dsb). */
export function resolveUploadPath(segments: string[]) {
  const target = path.resolve(UPLOAD_DIR, ...segments);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) return null;
  return target;
}

export class UploadError extends Error {}
