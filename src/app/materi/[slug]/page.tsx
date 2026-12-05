import type { Metadata } from "next";
import { Suspense } from "react";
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

export async function generateMetadata({
  params,
}: DetailMateriPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    return {
      title: "Materi Tidak Ditemukan | Lab Informatika SMP St. Hilarius",
    };
  }

  return {
    title: `${course.title} | Lab Informatika SMP St. Hilarius Parittiga`,
    description: course.summary ?? undefined,
  };
}

async function DetailMateriContent({
  params,
}: DetailMateriPageProps) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  return <CourseReader course={course} />;
}

function DetailMateriFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-9 w-44 rounded-xl bg-[#EFE9CE]" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-72 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7] lg:col-span-4" />
          <div className="space-y-4 lg:col-span-8">
            <div className="h-44 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]" />
            <div className="h-80 rounded-2xl border border-[#EADFA8] bg-[#FFFDF7]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DetailMateriPage({
  params,
}: DetailMateriPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCFBF0] text-[#1E293B]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<DetailMateriFallback />}>
          <DetailMateriContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}