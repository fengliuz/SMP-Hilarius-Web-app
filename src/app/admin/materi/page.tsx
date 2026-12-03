import type { Metadata } from "next";
import AdminCourseList from "@/components/admin/AdminCourseList";
import AdminFrame from "@/components/admin/AdminFrame";
import { getAllCoursesForAdmin } from "@/lib/courses";

export const metadata: Metadata = {
  title: "Kelola Materi | Admin Lab Informatika",
  robots: { index: false, follow: false },
};

export default function AdminMateriPage() {
  return (
    <AdminFrame
      active="materi"
      path="/admin/materi"
      title="Kelola Materi"
      description="Buat, ubah, atau hapus materi pembelajaran. Cukup isi judul untuk mulai — bab, file praktikum, dan kuis bisa ditambahkan kapan saja."
    >
      <CourseList />
    </AdminFrame>
  );
}

async function CourseList() {
  const courses = await getAllCoursesForAdmin();
  return <AdminCourseList courses={courses} />;
}
