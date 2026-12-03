import type { Metadata } from "next";
import AdminFrame from "@/components/admin/AdminFrame";
import CourseEditor from "@/components/admin/CourseEditor";

export const metadata: Metadata = {
  title: "Materi Baru | Admin Lab Informatika",
  robots: { index: false, follow: false },
};

export default function NewCoursePage() {
  return (
    <AdminFrame active="materi" path="/admin/materi/baru" title="Materi Baru">
      <CourseEditor course={null} />
    </AdminFrame>
  );
}
