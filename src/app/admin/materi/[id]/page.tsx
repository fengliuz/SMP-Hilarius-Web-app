import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import AdminFrame from "@/components/admin/AdminFrame";
import CourseEditor from "@/components/admin/CourseEditor";
import { getCourseByIdForAdmin } from "@/lib/courses";

export const metadata: Metadata = {
  title: "Ubah Materi | Admin Lab Informatika",
  robots: { index: false, follow: false },
};

export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminFrame active="materi" path="/admin/materi" title="Ubah Materi">
      <EditCourse params={params} />
    </AdminFrame>
  );
}

// Baru dijalankan setelah AdminFrame memastikan sesi admin valid.
async function EditCourse({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const courseId = Number(id);
  const course = Number.isInteger(courseId) && courseId > 0 ? await getCourseByIdForAdmin(courseId) : null;

  if (!course) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] p-8 text-center">
        <SearchX className="mx-auto h-10 w-10 text-[#EAB308]" />
        <p className="mt-3 text-lg font-extrabold text-[#1E293B]">Materi tidak ditemukan</p>
        <p className="mt-1 text-sm text-slate-600">Mungkin sudah dihapus.</p>
        <Link
          href="/admin/materi"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-bold text-white hover:bg-[#1E40AF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar materi
        </Link>
      </div>
    );
  }

  return <CourseEditor key={course.id} course={course} />;
}
