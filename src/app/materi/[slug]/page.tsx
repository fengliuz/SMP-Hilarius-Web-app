import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseReader from "@/components/CourseReader";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { courses } from "@/data/mockData";

interface DetailMateriPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return courses.map((course) => ({
    slug: course.slug,
  }));
}

export async function generateMetadata({
  params,
}: DetailMateriPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = courses.find((item) => item.slug === slug);

  if (!course) {
    return {
      title: "Materi Tidak Ditemukan | Lab Informatika SMP St. Hilarius",
    };
  }

  return {
    title: `${course.title} | Lab Informatika SMP St. Hilarius Parittiga`,
    description: course.summary,
  };
}

export default async function DetailMateriPage({
  params,
}: DetailMateriPageProps) {
  const { slug } = await params;
  const course = courses.find((item) => item.slug === slug);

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
