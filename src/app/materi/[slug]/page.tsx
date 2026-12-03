import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseReader from "@/components/CourseReader";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getPublishedCourseBySlug, getPublishedCourses } from "@/lib/courses";

interface DetailMateriPageProps {
  params: Promise<{ slug: string }>;
}

/** Slug pengganti saat database belum berisi materi (Next butuh minimal satu). */
const PLACEHOLDER_SLUG = "__belum-ada-materi__";

export async function generateStaticParams() {
  const courses = await getPublishedCourses();
  if (courses.length === 0) return [{ slug: PLACEHOLDER_SLUG }];
  return courses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: DetailMateriPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    return { title: "Materi Tidak Ditemukan | Lab Informatika SMP St. Hilarius" };
  }

  return {
    title: `${course.title} | Lab Informatika SMP St. Hilarius Parittiga`,
    description: course.summary ?? undefined,
  };
}

export default async function DetailMateriPage({ params }: DetailMateriPageProps) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />
      <main className="flex-1">
        <CourseReader course={course} />
      </main>
      <Footer />
    </div>
  );
}
