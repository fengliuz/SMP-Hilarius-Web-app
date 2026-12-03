import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { MAX_UPLOAD_BYTES, saveUpload, UploadError } from "@/lib/uploads";

/** Unggah file praktikum (khusus admin). Body: multipart/form-data dengan field "file". */
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Sesi admin berakhir. Silakan masuk lagi." }, { status: 401 });
  }

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES + 1024 * 1024) {
    return NextResponse.json({ error: "File terlalu besar." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Data unggahan tidak valid." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Pilih file yang akan diunggah." }, { status: 400 });
  }

  try {
    const saved = await saveUpload(file);
    return NextResponse.json(saved);
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Gagal mengunggah file:", error);
    return NextResponse.json({ error: "File gagal disimpan di server." }, { status: 500 });
  }
}
